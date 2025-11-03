import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ReplyEmailRequest {
  customerEmail: string;
  customerName: string;
  replyMessage: string;
  originalMessage: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { customerEmail, customerName, replyMessage, originalMessage }: ReplyEmailRequest = await req.json();

    // Send reply to customer
    const emailResponse = await resend.emails.send({
      from: "IUBN Support <onboarding@resend.dev>",
      to: [customerEmail],
      subject: "Response to Your Message - IUBN",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Response from IUBN Team</h2>
          
          <p>Dear ${customerName},</p>
          
          <p>Thank you for reaching out to us. Here's our response to your inquiry:</p>

          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="white-space: pre-wrap; margin: 0;">${replyMessage}</p>
          </div>

          <div style="border-left: 4px solid #e5e7eb; padding-left: 16px; margin: 20px 0;">
            <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;"><strong>Your original message:</strong></p>
            <p style="color: #6b7280; font-size: 14px; white-space: pre-wrap; margin: 0;">${originalMessage}</p>
          </div>

          <p>If you have any further questions, please don't hesitate to contact us.</p>

          <p>Best regards,<br>
          <strong>The IUBN Team</strong></p>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          
          <p style="color: #6b7280; font-size: 12px;">
            IUBN - Empowering Your Business Journey<br>
            Email: iubn6880@gmail.com<br>
            Phone: +263 78 636 5072
          </p>
        </div>
      `,
    });

    console.log("Reply email sent:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true,
        emailResponse 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-reply-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
