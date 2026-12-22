import ContactFormTemplate from "@/components/ContactFormTemplate";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  const { name, email, subject, message, phone } = await req.json();
  try {
    const { data, error } = await resend.emails.send({
      from: "Fit-swim Website <info@fit-swim.de>",
      to: ["info@fit-swim.de"],
      subject: `Kontaktformular - ${subject}`,
      // Rendering needs @react-email/render, which resend only lists as an optional peer.
      react: ContactFormTemplate({ name, email, subject, message, phone }),
    });

    if (error) {
      console.error("Contact form email failed:", error);
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    console.error("Contact form email failed:", error);
    return Response.json({ error: "Email could not be sent" }, { status: 500 });
  }
}
