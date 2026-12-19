// Cloudflare Pages Function: serves /u/{username} (a friend link: join their circle
//). The static page does all the work client-side with the
// token from the URL; this just returns it with HTTP 200 so link previews
// and browsers get the page, not a 404. Same pattern as functions/s.
export async function onRequestGet(context) {
    const { request, env } = context
    const res = await env.ASSETS.fetch(new URL('/u/index.html', request.url))
    return new Response(await res.text(), {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    })
}
