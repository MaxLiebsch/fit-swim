import { revalidatePath } from "next/cache";

// Menu and footer list the topic pages, and prices appear on several pages,
// so every page has to be refreshed.
export function revalidateSite() {
  revalidatePath("/", "layout");
}
