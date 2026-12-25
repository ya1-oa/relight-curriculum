r"""httplab: an HTTP/1.1 server (module N5). Run `python3 check_httplab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only, and not the modules http, socketserver, wsgiref, urllib,
email or mimetypes. Parts 1 to 3 have no sockets in them and run in the browser. Part 4 opens a port on your own
machine (127.0.0.1), so it needs Linux, macOS, WSL or Termux.

Bytes come in and go out as bytes. The names and values of header fields are str, decoded with latin-1."""
import gzip, hashlib, os, re, socket, threading, time


class Refuse(Exception):
    """A request that can't be answered normally, such as Refuse(400, "no Host")."""
    def __init__(self, status, why=""): super().__init__(f"{status} {why}"); self.status = status


class Request:
    """headers: a dict from the name in lower case to the value. Repeated fields are joined with ", "."""
    def __init__(self, method, target, version, headers, body=b""):
        self.method, self.target, self.version, self.headers, self.body = method, target, version, headers, body
    def __repr__(self): return f"Request({self.method!r}, {self.target!r}, {self.version!r}, {self.headers}, {self.body[:60]!r})"


class Response:
    """headers: a list of (name, value). Content-Length, Connection and Date are added in part 3, not here."""
    def __init__(self, status, headers=(), body=b""): self.status, self.headers, self.body = status, list(headers), body
    def __repr__(self): return f"Response({self.status}, {self.headers}, {self.body[:60]!r})"


REASON = {100: "Continue", 200: "OK", 201: "Created", 204: "No Content", 206: "Partial Content", 301: "Moved Permanently", 304: "Not Modified", 400: "Bad Request", 404: "Not Found", 405: "Method Not Allowed", 408: "Request Timeout", 409: "Conflict", 412: "Precondition Failed",
          413: "Content Too Large", 414: "URI Too Long", 416: "Range Not Satisfiable", 417: "Expectation Failed", 431: "Request Header Fields Too Large", 500: "Internal Server Error", 501: "Not Implemented", 503: "Service Unavailable", 505: "HTTP Version Not Supported"}
TYPES = {".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml"}


# ---------------------------------------------------------------- PART 1: from bytes to requests
class Reader:
    r"""Turns a stream of bytes into requests. The bytes arrive in pieces that say nothing about where a request ends:
    one piece may hold half a line, or three requests. The result must not depend on how the stream was cut.

    feed(data) adds a piece. next() returns the next complete Request, or None if more bytes are needed. It raises
    Refuse(status) if the stream is wrong. After that, nothing in it can be trusted, and next() raises the same again.

    The head is everything from the request line to the empty line. Judge it only when it is complete, or too long:
      414  the request line has more than max_head bytes (without its line end)
      431  the whole head has more than max_head bytes (with all line ends)
    Then, all with status 400 if nothing else is said:
    - Empty lines before a request are skipped, and don't count. Every line ends in \r\n. A \r or \n alone is wrong.
    - Request line: method, one space, target, one space, version. A method is a token: letters, digits and
      !#$%&'*+-.^_`|~   HTTP/1.2 to 1.9 count as HTTP/1.1, and version
      then says HTTP/1.1. Any other HTTP/x.y except 1.0: 505.
    - The target has only visible ASCII characters. It is a path that begins with /, or * for OPTIONS, or http://host/path.
      Of the last form, only the path stays in target ("/" if it is empty), and its host replaces the field Host.
    - Field: a token, a colon directly after it, and a value. Spaces and tabs around the value are removed. Control
      characters in a value (except tab) are wrong, and so is a line that begins with a space or tab.
    - Host: exactly one in 1.1, at most one in 1.0. Its value has no space, comma, / or @ in it, but may be empty.
    - Transfer-Encoding: wrong in 1.0, and wrong together with Content-Length. The last coding must be chunked, and
      only once. With others before it: 501. Letters count alike, large or small.
    - Content-Length: digits only. A list of equal values, such as 5, 5, counts as one.
      Without both fields there is no body.

    A body of more than max_body bytes: 413, as soon as the length is known.
    A chunked body: size in hex digits, perhaps ; and anything, \r\n, that many bytes, \r\n, and so on until size 0.
    Then fields as in the head (checked, but thrown away) and an empty line. A size line has at most 200 bytes, and
    the part after size 0 at most max_head: 431."""

    def __init__(self, max_head=8000, max_body=1_000_000):
        self.max_head, self.max_body = max_head, max_body
        # TODO

    def feed(self, data): pass  # TODO

    def next(self): return None  # TODO

    @property
    def expects(self):
        """The value of the field Expect in lower case, if a head is complete, has that field, and not one byte of the
        body has arrived, although there should be one. Otherwise None. It is asked after next() returned None."""
        return None  # TODO

    @property
    def begun(self):
        """Whether a request has begun and isn't complete."""
        return False  # TODO


# ---------------------------------------------------------------- PART 2: files
def handle(request, folder):
    r"""Answer a request with the files in folder. Returns a Response. Its body may be empty.

    The path. Cut off the query from ? on. Replace %XX by its byte, and decode as UTF-8. If that fails, or there is a
    zero byte: 400. Then 404 if a part between two / is empty (except the last), is . or .., or contains a \ .
    404 too if the path leads out of folder through a symbolic link.
    A path that ends in / means the file index.html in that folder. A folder without / at the end: 301 with Location,
    the path as it came plus / (and the query, if there was one).

    GET, HEAD    200 with the file, or 404. Content-Type from TYPES, otherwise application/octet-stream.
                 HEAD gives the same Response as GET. The body is left out in part 3.
    PUT          write the body to the file: 201 if it is new, 204 if not. A reader never sees half a file. 409 if the
                 folder for it doesn't exist, if the name is that of a folder, or if the path ends in / .
    DELETE       204, or 404 if there is no such file
    others       405 for POST, PATCH, OPTIONS, TRACE and CONNECT, with Allow: GET, HEAD, PUT, DELETE. Otherwise 501.
                 The method is looked at before the path.

    Validators. 200, 206 and 304 carry an ETag: the first 32 hex digits of the content's SHA-256, in double quotes.
    If-None-Match with the present tag, or * for a file that exists: 304 for GET and HEAD, 412 for PUT and DELETE.
    If-Match without the present tag: 412, for all four methods. For a file that doesn't exist: 412 for PUT. For the
    others 404, since a server ignores conditions if the answer would be an error without them (RFC 9110, 13.2.1).
    Both fields hold * or a list with commas. For If-None-Match, a W/ before a tag is ignored. In If-Match, such a tag
    never fits. If-Match is looked at first.

    Compression. For the types text/..., application/json and image/svg+xml, always send Vary: Accept-Encoding. If the
    client accepts gzip, the file has at least 200 bytes, and there is no Range: compress it, add Content-Encoding: gzip,
    and put -gz before the closing quote of the tag. It is another content, so it needs another tag. For If-Match, the
    plain tag counts.
    Accept-Encoding: names with commas between them, perhaps with ;q=0.5 . Large and small letters count alike. q=0 means
    no. * stands for every name that isn't listed. Without the field, don't compress.

    Ranges. Only for GET, only after everything else would give 200, and only if there is no If-Range:
    bytes=2-5 | bytes=2- | bytes=-3     206 with these bytes (the last place is included, and is cut to the end), and
                                        Content-Range: bytes 2-5/10
    Beyond the end, or bytes=-0         416 with Content-Range: bytes */10
    Several ranges, or anything else    as if there were no Range
    200 and 206 for GET and HEAD carry Accept-Ranges: bytes. With a Range that is ignored for its form, don't compress."""
    return Response(501)  # TODO


# ---------------------------------------------------------------- PART 3: a connection
class Connection:
    r"""One client, still without a socket. handler takes a Request and returns a Response.
    receive(data) takes the bytes that arrived and returns the bytes to send. b"" says that the client sends no more.
    closed becomes True if the connection is to be closed after these bytes. After that receive returns b"".

    - Answer all complete requests, in their order. One receive may complete several.
    - A response: HTTP/1.1, status, reason, \r\n, fields, empty line, body. Content-Length always, except with 204 and
      304. Date always, such as  Sun, 06 Nov 1994 08:49:37 GMT  (English names, whatever the system's language is).
    - For HEAD, everything as it is, with the length of the body, but without the body. 204 and 304 have no body either.
    - The connection stays open in 1.1, unless the request says Connection: close. In 1.0 it is closed, unless the
      request says Connection: keep-alive. The field is a list with commas, and letters count alike.
      If it will be closed, the response says Connection: close. If a 1.0 connection stays open, Connection: keep-alive.
    - After a request that ends the connection, ignore everything that follows.
    - Refuse from the Reader: a response with that status, and close.
    - An exception in handler, or a Response with \r, \n or a zero byte in a field: 500 without details. Stay open.
    - Expect: 100-continue in 1.1: if the client waits for permission to send the body, send
      HTTP/1.1 100 Continue\r\n\r\n   once for this request. Any other Expect in 1.1: 417, and close. In 1.0, ignore it."""

    def __init__(self, handler, max_head=8000, max_body=1_000_000):
        self.closed = False
        # TODO

    def receive(self, data): return b""  # TODO

    def expire(self):
        """The client took too long. If a request has begun, return a response with 408, otherwise b"". Close."""
        return b""  # TODO


# ---------------------------------------------------------------- PART 4: sockets
class Server:
    """Accepts connections on 127.0.0.1 and serves each with a Connection.
    - Many clients at once. One that sends slowly, reads slowly or does nothing never holds up another.
    - idle: seconds that a client has for each complete request, counted from the last response (or the beginning of
      the connection), *not* from its last byte. Then expire() and close.
    - most: connections at once. A further one gets a response with 503 and Connection: close.
    - A client that disappears in the middle must not disturb anything, or leave a connection counted.
    - Closing: if you close while bytes from the client are unread, the system may tell it "connection reset", and it
      loses your last response. So stop sending first (shutdown), then read and throw away for up to a second, or
      until the client closes. Then close."""

    def __init__(self, handler, port=0, idle=5.0, most=100, max_body=1_000_000):
        self.port = port  # after start(): the real one, if it was 0
        # TODO

    def start(self): pass  # TODO  begin to listen, and return at once

    def stop(self): pass  # TODO  accept no more, close idle connections, let requests that are being answered finish


# ---------------------------------------------------------------- given
if __name__ == "__main__":
    import sys
    where = sys.argv[1] if len(sys.argv) > 1 else "."
    s = Server(lambda q: handle(q, where), port=8080); s.start(); print(f"http://127.0.0.1:{s.port}/  Ctrl-C ends it")
    try:
        while True: time.sleep(1)
    except KeyboardInterrupt: s.stop()
