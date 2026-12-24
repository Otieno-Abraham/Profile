// Serves /media/ files in pieces (HTTP range requests), which iPhones need to play video.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
    if (res.status !== 200) return res;
    const headers = new Headers(res.headers);
    headers.set("Accept-Ranges", "bytes");
    const body = await res.arrayBuffer();
    const size = body.byteLength;
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
    const head = request.method === "HEAD";
    if (!m || (!m[1] && !m[2])) {
      headers.set("Content-Length", String(size));
      return new Response(head ? null : body, { headers });
    }
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(head ? null : body.slice(start, end + 1), { status: 206, headers });
  },
};
