const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS , PATCH",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function withCORS(handler) {
  return async function (...args) {
    const req = args[0];

    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Pass all arguments to the handler (req, context, etc.)
    const response = await handler(...args);

    // Add CORS headers to the response
    const newHeaders = new Headers(response.headers);
    Object.entries(corsHeaders).forEach(([key, value]) => {
      newHeaders.set(key, value);
    });

    return new Response(response.body, {
      status: response.status,
      headers: newHeaders,
    });
  };
}
