//! pool.rs: a pool of N slots whose slots give themselves back (module H1).
//! Use `core` only: no `std`, no Box, no Vec. The checker looks.
use core::cell::{Cell, UnsafeCell};
use core::mem::MaybeUninit;
use core::ops::{Deref, DerefMut};

/// N slots for values of type T (N is at most 65,534), and a free list kept in `next`.
pub struct Pool<T, const N: usize> {
    slots: [UnsafeCell<MaybeUninit<T>>; N],
    next: [Cell<u16>; N],
    head: Cell<u16>,
}

/// One slot in use. It dereferences to the T, and dropping it drops the T and frees the slot.
pub struct PoolBox<'a, T, const N: usize> {
    pool: &'a Pool<T, N>,
    index: u16,
}

impl<T, const N: usize> Pool<T, N> {
    /// All slots free. The first value goes in slot 0.
    pub fn new() -> Self { todo!() }
    /// Move `value` into a free slot, or hand it back if there is none. Constant time.
    pub fn alloc(&self, value: T) -> Result<PoolBox<'_, T, N>, T> { let _ = value; todo!() }
    /// How many slots are free. May walk the list.
    pub fn available(&self) -> usize { todo!() }
}

impl<T, const N: usize> Deref for PoolBox<'_, T, N> {
    type Target = T;
    fn deref(&self) -> &T { todo!() }
}
impl<T, const N: usize> DerefMut for PoolBox<'_, T, N> {
    fn deref_mut(&mut self) -> &mut T { todo!() }
}
impl<T, const N: usize> Drop for PoolBox<'_, T, N> {
    fn drop(&mut self) { todo!() }
}
