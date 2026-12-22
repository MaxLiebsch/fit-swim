import { revalidateSite } from "@/payload/hooks/revalidateSite";
import { seoFields } from "@/payload/fields/seo";
import { CollectionConfig } from "payload";

// Paths under / that already belong to other pages.
const reservedSlugs = [
  "about",
  "admin",
  "api",
  "calendar",
  "contact",
  "imprint",
  "pricing",
  "privacy",
  "testimonials",
];

export const TopicPages: CollectionConfig = {
  slug: "topic-pages",
  labels: {
    singular: "Themenseite",
    plural: "Themenseiten",
  },
  access: {
    // Drafts are only visible to logged-in editors.
    read: ({ req }) =>
      req.user ? true : { _status: { equals: "published" } },
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "order"],
  },
  defaultSort: "order",
  versions: {
    drafts: true,
  },
  hooks: {
    afterChange: [
      ({ doc, previousDoc }) => {
        if (
          doc._status === "published" ||
          previousDoc?._status === "published"
        ) {
          revalidateSite();
        }
      },
    ],
    afterDelete: [() => revalidateSite()],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: "Kurzer Name für Menü und Footer, z. B. Kinderschwimmen.",
      },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      validate: (value: string | null | undefined) => {
        if (!value || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
          return "Nur Kleinbuchstaben, Zahlen und Bindestriche, z. B. kinderschwimmen.";
        }
        if (reservedSlugs.includes(value)) {
          return "Diese Adresse gehört schon zu einer anderen Seite.";
        }
        return true;
      },
      admin: {
        description:
          "Adresse der Seite, z. B. kinderschwimmen für /kinderschwimmen. Nach der Veröffentlichung nicht mehr ändern.",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Reihenfolge in Menü und Footer, kleinste Zahl zuerst.",
      },
    },
    seoFields,
    {
      name: "heading",
      type: "text",
      required: true,
      admin: { description: "Hauptüberschrift (H1) mit Thema und Ort." },
    },
    {
      name: "shortAnswer",
      type: "textarea",
      required: true,
      admin: {
        description:
          "Zwei bis drei Sätze: für wen, wo und was es kostet. Google und ChatGPT zitieren diesen Text am ehesten.",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "steps",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "So läuft es ab",
        },
        {
          name: "items",
          type: "array",
          fields: [
            { name: "title", type: "text", required: true },
            { name: "description", type: "textarea" },
          ],
        },
        {
          name: "note",
          type: "textarea",
          admin: { description: "Text unter den Schritten." },
        },
      ],
    },
    {
      name: "pricing",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "Preise und Ort",
        },
        {
          name: "showPackages",
          type: "checkbox",
          defaultValue: true,
          admin: {
            description: "Zeigt die Pakete von der Preisseite an.",
          },
        },
        {
          name: "text",
          type: "textarea",
          admin: {
            description: "Ort, Termine, Badeintritt und Besonderheiten.",
          },
        },
      ],
    },
    {
      name: "benefits",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "Warum Einzelunterricht",
        },
        {
          name: "items",
          type: "array",
          fields: [
            { name: "title", type: "text", required: true },
            { name: "description", type: "textarea" },
          ],
        },
        {
          name: "note",
          type: "textarea",
          admin: { description: "Text unter den Vorteilen." },
        },
      ],
    },
    {
      name: "example",
      type: "group",
      admin: {
        description:
          "Optional. Nur mit Einverständnis der Person, bei Kindern der Eltern.",
      },
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "Aus dem Training",
        },
        { name: "text", type: "textarea" },
        { name: "quote", type: "textarea" },
        { name: "quoteAuthor", type: "text" },
      ],
    },
    {
      name: "faq",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "Häufige Fragen",
        },
        {
          name: "faqs",
          type: "array",
          fields: [
            { name: "question", type: "text", required: true },
            { name: "answer", type: "textarea", required: true },
          ],
        },
      ],
    },
    {
      name: "cta",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          defaultValue: "Bereit für deine erste Stunde?",
        },
        { name: "text", type: "textarea" },
        {
          name: "buttonText",
          type: "text",
          defaultValue: "Termin buchen",
        },
        {
          name: "buttonLink",
          type: "text",
          defaultValue: "/calendar",
        },
      ],
    },
  ],
};
