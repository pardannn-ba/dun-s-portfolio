/**
 * Profile details for the site owner. Copy that changes with the selected
 * language lives in the translation dictionary, not here.
 */

export const profile = {
  name: "Fardan Bakhtiyar",
  firstName: "Fardan",
  initials: "FB",
  location: "Lisbon, Portugal",
  email: "mfardanbakhtiyar09@gmail.com",
  /** Portrait shown on the About page. Swap the file to change the photo. */
  photo: "/images/profile-portrait.jpg",
};

export type SocialId = "github" | "instagram" | "whatsapp";

export interface Social {
  id: SocialId;
  /** Brand names are the same in every language. */
  label: string;
  handle: string;
  href: string;
}

export const socials: Social[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "@pardannn-ba",
    href: "https://github.com/pardannn-ba",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@frdnnba2",
    href: "https://www.instagram.com/frdnnba2/",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "082120995324",
    href: "https://wa.me/6282120995324",
  },
];

export const GITHUB_URL = socials[0].href;
