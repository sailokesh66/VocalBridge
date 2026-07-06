const corsHeaders: HeadersInit = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return new Response(
        JSON.stringify({ error: "Invalid file upload" }),
        { status: 400, headers: corsHeaders }
      );
    }

    const name = file.name.toLowerCase();

    // ✅ ONLY TXT FILES
    if (name.endsWith(".txt")) {
      const text = await file.text();
      return new Response(
        JSON.stringify({ text }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // ❌ DOC
    if (name.endsWith(".doc")) {
      return new Response(
        JSON.stringify({
          error: "Unsupported file format",
          message: "Please convert .doc to .docx before uploading."
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    // ❌ DOCX (handled elsewhere)
    if (name.endsWith(".docx")) {
      return new Response(
        JSON.stringify({
          error: "DOCX handled separately",
          message: "DOCX files are processed by the document translation service."
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    // ❌ PDF
    if (name.endsWith(".pdf")) {
      return new Response(
        JSON.stringify({
          error: "PDF not supported",
          message: "Please convert PDF to DOCX or TXT."
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unsupported file type" }),
      { status: 400, headers: corsHeaders }
    );

  } catch (err) {
    console.error("Extract document error:", err);
    return new Response(
      JSON.stringify({ error: "Text extraction failed" }),
      { status: 500, headers: corsHeaders }
    );
  }
});