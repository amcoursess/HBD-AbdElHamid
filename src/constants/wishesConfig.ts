export const CFG = {
  api: "https://abdelhamid-hbd.abdelhamidmabm.workers.dev/",
  page: 12,
  refreshMs: 60000,
} as const;

// السنة الحالية بتستقبل رسائل جديدة، والباقي للعرض فقط.
// لو ضفت سنة جديدة: ضيفها هنا وفي YEAR_SHEETS في سكريبت جوجل.
export const CURRENT_YEAR = 2026;
export const YEARS: number[] = [2026, 2025];

export interface AvatarOption {
  src: string;
  label: string;
}

export const AVATARS: AvatarOption[] = [
  { src: "https://www.svgrepo.com/show/384670/account-avatar-profile-user.svg", label: "شخصية ١" },
  { src: "https://www.svgrepo.com/show/384671/account-avatar-profile-user-14.svg", label: "شخصية ٢" },
  { src: "https://www.svgrepo.com/show/384683/account-avatar-profile-user-8.svg", label: "شخصية ٣" },
  { src: "https://www.svgrepo.com/show/384680/account-avatar-profile-user-4.svg", label: "شخصية ٤" },
  { src: "https://www.svgrepo.com/show/384678/account-avatar-profile-user-9.svg", label: "شخصية ٥" },
  { src: "https://www.svgrepo.com/show/384674/account-avatar-profile-user-11.svg", label: "شخصية ٦" },
  { src: "https://www.svgrepo.com/show/384673/account-avatar-profile-user-5.svg", label: "شخصية ٧" },
  { src: "https://www.svgrepo.com/show/384681/account-avatar-profile-user-16.svg", label: "شخصية ٨" },
  { src: "https://www.svgrepo.com/show/384669/account-avatar-profile-user-13.svg", label: "شخصية ٩" },
  { src: "https://www.svgrepo.com/show/404543/avatar-beard-man-person.svg", label: "شخصية ١٠" },
  { src: "https://www.svgrepo.com/show/404551/avatar-man-profile-user-5.svg", label: "شخصية ١١" },
  { src: "https://www.svgrepo.com/show/404554/avatar-man-profile-user-4.svg", label: "شخصية ١٢" },
  { src: "https://www.svgrepo.com/show/404552/avatar-islam-man-muslim.svg", label: "شخصية ١٣" },
  { src: "https://www.svgrepo.com/show/404546/avatar-man-profile-user-6.svg", label: "شخصية ١٤" },
];

export type CardStyleId =
  | "Style1"
  | "Style2"
  | "Style3"
  | "Style4"
  | "Style5"
  | "Style6"
  | "Style7"
  | "Style8"
  | "Style9"
  | "Style10";

export interface StyleOption {
  id: CardStyleId;
  name: string;
  bg: string;
  bd: string;
  accent: string;
}

// IDs must stay identical to saved Google Sheet records
export const STYLES: StyleOption[] = [
  { id: "Style1", name: "ذهبي ملكي", bg: "#fbf6e8", bd: "#e6d4a3", accent: "#b8862b" },
  { id: "Style2", name: "أزرق هادئ", bg: "#eef4fc", bd: "#c6d9f1", accent: "#3f7fd0" },
  { id: "Style3", name: "احتفالي", bg: "#fff4d6", bd: "#f6dc96", accent: "#f0a81b" },
  { id: "Style4", name: "زمردي", bg: "#eaf6f1", bd: "#bfe3d6", accent: "#1f9d7e" },
  { id: "Style5", name: "وردي راقي", bg: "#fbeef3", bd: "#f0c6d7", accent: "#d6558a" },
  { id: "Style6", name: "بنفسجي", bg: "#f2eefb", bd: "#d6cbf0", accent: "#7d5fd6" },
  { id: "Style7", name: "كحلي ونيون", bg: "#14213d", bd: "#14213d", accent: "#3cc7dc" },
  { id: "Style8", name: "كلاسيكي أنيق", bg: "#ffffff", bd: "#dcdfe6", accent: "#9aa3b5" },
  { id: "Style9", name: "برونزي دافئ", bg: "#f8eee6", bd: "#e8cdb7", accent: "#c4733f" },
  { id: "Style10", name: "أحمر ملكي", bg: "#fbecee", bd: "#efc3c9", accent: "#c63a4b" },
];

export const SECRET = "رسالة سرية" as const;
export const PUBLIC = "رسالة عامة" as const;

export const QUICK_WISHES: string[] = [
  "كل سنة وانت طيب يا عبحميد، وعقبال سنين كتير كلها صحة ونجاح وراحة بال!",
  "سنة جديدة عليك مليانة فرح وتحقيق لكل أحلامك يا صاحبي الغالي.",
  "عيد ميلاد سعيد يا عبدالحميد! دايماً منور حياتنا بروحك الحلوة وجدعنتك.",
  "ربنا يجعل السنة دي أجمل بكتير من اللي فاتت ويحقق لك كل اللي بتتمناه.",
];
