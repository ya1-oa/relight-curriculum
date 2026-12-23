// Checker for pool.rs. Put both files in one folder, then:
//   rustc --edition 2021 --test check_pool.rs -o check_pool && ./check_pool
#![allow(dead_code)]
mod pool;
use pool::Pool;
use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;
use std::process::Command;

thread_local!(static HEAP: Cell<usize> = const { Cell::new(0) });
struct Counting;
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, l: Layout) -> *mut u8 { let _ = HEAP.try_with(|h| h.set(h.get() + 1)); System.alloc(l) }
    unsafe fn dealloc(&self, p: *mut u8, l: Layout) { System.dealloc(p, l) }
}
#[global_allocator]
static A: Counting = Counting;

struct Noisy<'a>(&'a Cell<u32>, u32);
impl Drop for Noisy<'_> { fn drop(&mut self) { self.0.set(self.0.get() + 1); } }

#[test]
fn a_full_pool_hands_the_value_back() {
    let p: Pool<u64, 4> = Pool::new();
    assert_eq!(p.available(), 4);
    let held: Vec<_> = (0..4).map(|i| p.alloc(i * 10).ok().expect("a free slot was refused")).collect();
    assert_eq!(p.available(), 0);
    match p.alloc(99) { Err(v) => assert_eq!(v, 99), Ok(_) => panic!("a full pool accepted a fifth value") }
    for (i, b) in held.iter().enumerate() { assert_eq!(**b, i as u64 * 10); }
    drop(held);
    assert_eq!(p.available(), 4);
}
#[test]
fn values_live_inside_the_pool_and_never_overlap() {
    let p: Pool<[u32; 3], 8> = Pool::new();
    let (lo, hi) = (&p as *const _ as usize, &p as *const _ as usize + std::mem::size_of_val(&p));
    let mut held: Vec<_> = (0..8u32).map(|i| p.alloc([i; 3]).ok().unwrap()).collect();
    let mut at: Vec<usize> = held.iter().map(|b| &**b as *const _ as usize).collect();
    assert!(at.iter().all(|a| *a >= lo && a + 12 <= hi), "a value lives outside the pool");
    assert!(at.windows(2).all(|w| w[1] == w[0] + 12), "slots should be handed out in order from slot 0");
    at.sort(); at.dedup(); assert_eq!(at.len(), 8);
    for b in held.iter_mut() { b[1] += 100; }
    for (i, b) in held.iter().enumerate() { assert_eq!(**b, [i as u32, i as u32 + 100, i as u32]); }
}
#[test]
fn each_value_is_dropped_exactly_once() {
    let n = Cell::new(0);
    let p: Pool<Noisy, 2> = Pool::new();
    let a = p.alloc(Noisy(&n, 1)).ok().unwrap(); let b = p.alloc(Noisy(&n, 2)).ok().unwrap();
    assert_eq!(n.get(), 0, "moving a value into the pool must not drop it");
    let back = p.alloc(Noisy(&n, 3)).err().unwrap(); assert_eq!((back.1, n.get()), (3, 0)); drop(back);
    drop(a); assert_eq!(n.get(), 2); assert_eq!(b.1, 2);
    let c = p.alloc(Noisy(&n, 4)).ok().unwrap(); assert_eq!((n.get(), c.1), (2, 4), "reusing a slot must not drop its old value again");
    drop(b); drop(c); assert_eq!(n.get(), 4);
    drop(p); assert_eq!(n.get(), 4, "dropping an empty pool must drop nothing");
}
#[test]
fn a_million_uses_without_the_heap() {
    let p: Pool<u32, 16> = Pool::new();
    let mut held: [Option<pool::PoolBox<u32, 16>>; 16] = std::array::from_fn(|_| None);
    let before = HEAP.with(|h| h.get()); let mut r = 1u32; let mut live = 0usize;
    for _ in 0..1_000_000 {
        r ^= r << 13; r ^= r >> 17; r ^= r << 5; let i = (r >> 8) as usize % 16;
        match held[i].take() { Some(b) => { assert_eq!(*b, i as u32); live -= 1; } None => { held[i] = p.alloc(i as u32).ok(); assert!(held[i].is_some(), "refused with {live} of 16 in use"); live += 1; } }
    }
    assert_eq!(p.available(), 16 - live);
    assert_eq!(HEAP.with(|h| h.get()), before, "the pool used the heap");
}
#[test]
fn small_and_core_only() {
    assert!(std::mem::size_of::<Pool<[u8; 32], 64>>() <= 64 * 32 + 64 * 2 + 2, "at most 2 bytes a slot and 2 more: this is {}", std::mem::size_of::<Pool<[u8; 32], 64>>());
    let code: String = include_str!("pool.rs").lines().map(|l| l.split("//").next().unwrap()).collect::<Vec<_>>().join("\n");
    for w in ["std::", "alloc::", "Vec<", "String"] { assert!(!code.contains(w), "pool.rs mentions {w}, but the phone has only core"); }
}
/// Compiles a small program against your pool.rs and returns the compiler's errors ("" if it compiled).
fn compile(name: &str, body: &str) -> String {
    let dir = std::env::temp_dir().join(format!("relight-pool-{}-{name}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("pool.rs"), include_str!("pool.rs")).unwrap();
    std::fs::write(dir.join("t.rs"), format!("#![allow(warnings)]\nmod pool; use pool::Pool;\nfn main() {{ {body} }}")).unwrap();
    let o = Command::new("rustc").args(["--edition", "2021", "--emit=metadata", "t.rs"]).current_dir(&dir).output().expect("could not start rustc");
    let _ = std::fs::remove_dir_all(&dir);
    if o.status.success() { String::new() } else { String::from_utf8_lossy(&o.stderr).into_owned() }
}
#[test]
fn the_compiler_refuses_use_after_free() {
    assert_eq!(compile("ok", "let p: Pool<u8, 2> = Pool::new(); let b = p.alloc(1).ok().unwrap(); println!(\"{}\", *b); drop(b);"), "");
    let after = compile("moved", "let p: Pool<u8, 2> = Pool::new(); let b = p.alloc(1).ok().unwrap(); drop(b); println!(\"{}\", *b);");
    assert!(after.contains("E0382"), "using a box after dropping it should be error E0382:\n{after}");
    let outlive = compile("outlive", "let b; { let p: Pool<u8, 2> = Pool::new(); b = p.alloc(1).ok().unwrap(); } println!(\"{}\", *b);");
    assert!(outlive.contains("E0597"), "a box that outlives its pool should be error E0597:\n{outlive}");
}
