import sample4r1 from "../../assets/images/4R/792407415_1102503865499196_3934259826367382114_n.jpg"
import sample4r2 from "../../assets/images/4R/800811935_1108284168254499_3757498434033991924_n.jpg"
import sample4r3 from "../../assets/images/4R/827410632_1121079540308295_2634377257458982159_n.jpg"
import sample4r4 from "../../assets/images/4R/829508250_1121012003648382_4199104771591100325_n.jpg"
import sample4r5 from "../../assets/images/4R/837303712_1130235096059406_2990396977197573338_n.jpg"
import sampleCelebrity1 from "../../assets/images/celebrities/487831767_682967024119551_4807326496728451892_n.jpg"
import sampleCelebrity2 from "../../assets/images/celebrities/514335839_24030087399964744_7075563958592479806_n.jpg"
import sampleCelebrity3 from "../../assets/images/celebrities/514336387_24030086963298121_6167154865086490874_n.jpg"
import sampleCelebrity4 from "../../assets/images/celebrities/514348971_24030087076631443_7728283473116208041_n.jpg"
import sampleCelebrity5 from "../../assets/images/celebrities/514402051_24030087369964747_2842403867972199078_n.jpg"
import sampleCelebrity6 from "../../assets/images/celebrities/514525902_24030087109964773_8663476466272890589_n.jpg"
import sampleCelebrity7 from "../../assets/images/celebrities/514996453_24030087069964777_6623687603521799402_n.jpg"
import sampleCelebrity8 from "../../assets/images/celebrities/515093495_24030087296631421_8596716479434047151_n.jpg"
import sampleCelebrity9 from "../../assets/images/celebrities/515495918_24030087043298113_877888735191487997_n.jpg"
import sampleCelebrity10 from "../../assets/images/celebrities/515508864_24030087353298082_4905610315131596998_n.jpg"
import sampleCelebrity11 from "../../assets/images/celebrities/552866447_817903603959225_4985424242777837273_n.jpg"
import sampleCelebrity12 from "../../assets/images/celebrities/842529807_1134034489012800_3945681966537286837_n.jpg"
import sampleDedication1 from "../../assets/images/Strip Dedication/760285907_1072766731806243_8226541689418171325_n.jpg"
import sampleDedication2 from "../../assets/images/Strip Dedication/790426027_1096322982783951_8468782835076672626_n.jpg"
import sampleDedication3 from "../../assets/images/Strip Dedication/808823265_1108206311595618_3047141968604025082_n.jpg"
import sampleDedication4 from "../../assets/images/Strip Dedication/825278774_1121150520301197_6164435256417964723_n.jpg"
import sampleDedication5 from "../../assets/images/Strip Dedication/844394416_1135263775556538_3683089584223210422_n.jpg"
import sampleStrip1 from "../../assets/images/Strip/661073022_969650162117901_4886145373419887834_n.jpg"
import sampleStrip2 from "../../assets/images/Strip/682147332_991180949964822_5895681623426973379_n.jpg"
import sampleStrip3 from "../../assets/images/Strip/761641040_1071801085236141_7035749795392736300_n.jpg"
import sampleStrip4 from "../../assets/images/Strip/825292418_1121211916961724_3014112481982443470_n.jpg"
import sampleStrip5 from "../../assets/images/Strip/842901323_1134087399007509_3668997888585643742_n.jpg"
import samplePolaroid1 from "../../assets/images/polaroid/603899281_894968296252755_1158189937962232228_n.jpg"
import samplePolaroid2 from "../../assets/images/polaroid/694699279_1002702698812647_2653503931523486475_n.jpg"
import samplePolaroid3 from "../../assets/images/polaroid/778958004_1084863323929917_3255830678209466274_n.jpg"
import sampleSingle1 from "../../assets/images/single shots (freebies)/772140743_1078842774531972_2823155326441982843_n.jpg"
import sampleSingle2 from "../../assets/images/single shots (freebies)/789847164_1096298959453020_2833627554912809924_n.jpg"
import sampleSingle3 from "../../assets/images/single shots (freebies)/796080984_1114465307636385_2067290047061253127_n.jpg"
import sampleSingle4 from "../../assets/images/single shots (freebies)/844394416_1135296515553264_8364408066530596474_n.jpg"
import sampleSingle5 from "../../assets/images/single shots (freebies)/845653849_1134145945668321_9104692147069976012_n.jpg"

export type RecordStatus = "active" | "inactive" | "archived"

export interface AddOnRecord {
  id: string
  name: string
  description: string
  price: number
  image: string
  status: RecordStatus
}

export interface MediaRecord {
  id: string
  name: string
  category: string
  packageType?: string
  eventType?: string
  image: string
  status: RecordStatus
  featured: boolean
  order: number
}

export interface FeedbackRecord {
  id: string
  name: string
  event: string
  rating: number
  message: string
  reviewed: boolean
  public: boolean
  createdAt: string
}

export interface ServiceAreaRecord {
  id: string
  city: string
  area: string
  fee: number
  notes: string
  status: RecordStatus
}

export interface BlockedScheduleRecord {
  id: string
  date: string
  allDay: boolean
  startTime: string
  endTime: string
  reason: string
}

export interface AdminAccountRecord {
  id: string
  name: string
  email: string
  role: "Super Admin" | "Manager" | "Staff"
  status: RecordStatus
  lastActive: string
}

export interface BusinessSettings {
  businessName: string
  email: string
  phone: string
  facebook: string
  bookingLeadDays: number
  operatingHours: string
  paymentInstructions: string
  notifications: boolean
}

export interface AdminData {
  addons: AddOnRecord[]
  layouts: MediaRecord[]
  samples: MediaRecord[]
  feedback: FeedbackRecord[]
  areas: ServiceAreaRecord[]
  blocked: BlockedScheduleRecord[]
  terms: string
  accounts: AdminAccountRecord[]
  settings: BusinessSettings
}

export const ADMIN_DATA_KEY = "perfect-shots-admin-data-v1"

export const defaultAdminData: AdminData = {
  addons: [
    {
      id: "stop-time",
      name: "1 Hour Stop Time",
      description:
        "Pause booth operation for one hour while the setup remains at the venue.",
      price: 600,
      image: "",
      status: "active",
    },
    {
      id: "ext-standee",
      name: "1 Hour Extension Standee",
      description: "Add one hour of coverage to a standee package.",
      price: 1000,
      image: "",
      status: "active",
    },
    {
      id: "ext-magnet",
      name: "1 Hour Extension Magnet",
      description: "Add one hour of coverage to a magnet package.",
      price: 1500,
      image: "",
      status: "active",
    },
  ],
  layouts: [],
  samples: [
    {
      id: "repository-4r-acquaintance-party",
      name: "Acquaintance Party 4R Output",
      category: "Repository sample",
      packageType: "4R Standee",
      eventType: "Party",
      image: sample4r1,
      status: "active",
      featured: true,
      order: 0,
    },
    {
      id: "repository-4r-atasha",
      name: "Atasha Birthday and Christening 4R Output",
      category: "Repository sample",
      packageType: "4R Standee",
      eventType: "Birthday",
      image: sample4r2,
      status: "active",
      featured: true,
      order: 1,
    },
    {
      id: "repository-4r-nathalie",
      name: "Nathalie Joy Debut 4R Output",
      category: "Repository sample",
      packageType: "4R Standee",
      eventType: "Debut",
      image: sample4r3,
      status: "active",
      featured: true,
      order: 2,
    },
    {
      id: "repository-4r-elena",
      name: "Elena 60th Birthday 4R Output",
      category: "Repository sample",
      packageType: "4R Standee",
      eventType: "Birthday",
      image: sample4r4,
      status: "active",
      featured: false,
      order: 3,
    },
    {
      id: "repository-4r-wedding",
      name: "Wedding 4R Output",
      category: "Repository sample",
      packageType: "4R Standee",
      eventType: "Wedding",
      image: sample4r5,
      status: "active",
      featured: true,
      order: 4,
    },
    {
      id: "repository-strip-brynn",
      name: "Brynn Birthday Strip Output",
      category: "Repository sample",
      packageType: "Strip Bookmark Standee",
      eventType: "Birthday",
      image: sampleStrip1,
      status: "active",
      featured: true,
      order: 5,
    },
    {
      id: "repository-strip-chryztine",
      name: "Chryztine Debut Strip Output",
      category: "Repository sample",
      packageType: "Strip Bookmark Standee",
      eventType: "Debut",
      image: sampleStrip2,
      status: "active",
      featured: false,
      order: 6,
    },
    {
      id: "repository-strip-youth",
      name: "Seasons of Youth Strip Output",
      category: "Repository sample",
      packageType: "Strip Bookmark Standee",
      eventType: "Other",
      image: sampleStrip3,
      status: "active",
      featured: false,
      order: 7,
    },
    {
      id: "repository-strip-alice",
      name: "Alice 50th Birthday Strip Output",
      category: "Repository sample",
      packageType: "Strip Bookmark Standee",
      eventType: "Birthday",
      image: sampleStrip4,
      status: "active",
      featured: false,
      order: 8,
    },
    {
      id: "repository-strip-ylloissa",
      name: "Ylloissa Birthday Strip Output",
      category: "Repository sample",
      packageType: "Strip Bookmark Standee",
      eventType: "Birthday",
      image: sampleStrip5,
      status: "active",
      featured: false,
      order: 9,
    },
    {
      id: "repository-dedication-nicomedes",
      name: "Nicomedes Birthday Dedication Strip",
      category: "Repository sample",
      packageType: "Strip with Message Non-Magnet",
      eventType: "Birthday",
      image: sampleDedication1,
      status: "active",
      featured: false,
      order: 10,
    },
    {
      id: "repository-dedication-lianne",
      name: "Lianne Audrey Debut Dedication Strip",
      category: "Repository sample",
      packageType: "Strip with Message Non-Magnet",
      eventType: "Debut",
      image: sampleDedication2,
      status: "active",
      featured: true,
      order: 11,
    },
    {
      id: "repository-dedication-ava",
      name: "Ava Birthday Dedication Strip",
      category: "Repository sample",
      packageType: "Strip with Message Non-Magnet",
      eventType: "Birthday",
      image: sampleDedication3,
      status: "active",
      featured: false,
      order: 12,
    },
    {
      id: "repository-dedication-jasmine",
      name: "Jasmine Birthday Dedication Strip",
      category: "Repository sample",
      packageType: "Strip with Message Non-Magnet",
      eventType: "Birthday",
      image: sampleDedication4,
      status: "active",
      featured: false,
      order: 13,
    },
    {
      id: "repository-dedication-amari",
      name: "Amari Baptism Dedication Strip",
      category: "Repository sample",
      packageType: "Strip with Message Non-Magnet",
      eventType: "Christening",
      image: sampleDedication5,
      status: "active",
      featured: false,
      order: 14,
    },
    {
      id: "repository-polaroid-year-end",
      name: "Year End Party Polaroid Output",
      category: "Repository sample",
      packageType: "Polaroid Standee",
      eventType: "Party",
      image: samplePolaroid1,
      status: "active",
      featured: false,
      order: 15,
    },
    {
      id: "repository-polaroid-aceson",
      name: "Aceson Christening Polaroid Output",
      category: "Repository sample",
      packageType: "Polaroid Standee",
      eventType: "Christening",
      image: samplePolaroid2,
      status: "active",
      featured: false,
      order: 16,
    },
    {
      id: "repository-polaroid-baeleon",
      name: "Baeleon Birthday Polaroid Output",
      category: "Repository sample",
      packageType: "Polaroid Standee",
      eventType: "Birthday",
      image: samplePolaroid3,
      status: "active",
      featured: true,
      order: 17,
    },
    ...([
      [
        "repository-celebrity-01",
        "Celebrity Booth Output 01",
        sampleCelebrity1,
      ],
      [
        "repository-celebrity-02",
        "Celebrity Booth Output 02",
        sampleCelebrity2,
      ],
      [
        "repository-celebrity-03",
        "Celebrity Booth Output 03",
        sampleCelebrity3,
      ],
      [
        "repository-celebrity-04",
        "Celebrity Booth Output 04",
        sampleCelebrity4,
      ],
      [
        "repository-celebrity-05",
        "Celebrity Booth Output 05",
        sampleCelebrity5,
      ],
      [
        "repository-celebrity-06",
        "Celebrity Booth Output 06",
        sampleCelebrity6,
      ],
      [
        "repository-celebrity-07",
        "Celebrity Booth Output 07",
        sampleCelebrity7,
      ],
      [
        "repository-celebrity-08",
        "Celebrity Booth Output 08",
        sampleCelebrity8,
      ],
      [
        "repository-celebrity-09",
        "Celebrity Booth Output 09",
        sampleCelebrity9,
      ],
      [
        "repository-celebrity-10",
        "Celebrity Booth Output 10",
        sampleCelebrity10,
      ],
      [
        "repository-celebrity-11",
        "Celebrity Booth Output 11",
        sampleCelebrity11,
      ],
      [
        "repository-celebrity-12",
        "Celebrity Booth Output 12",
        sampleCelebrity12,
      ],
    ] as const).map(([id, name, image], index) => ({
      id,
      name,
      category: "Repository sample",
      packageType: "Celebrities",
      eventType: "Other",
      image,
      status: "active" as const,
      featured: index === 0 || index === 11,
      order: 18 + index,
    })),
    ...([
      [
        "repository-single-shot-01",
        "Complimentary Single Shot 01",
        sampleSingle1,
      ],
      [
        "repository-single-shot-02",
        "Complimentary Single Shot 02",
        sampleSingle2,
      ],
      [
        "repository-single-shot-03",
        "Complimentary Single Shot 03",
        sampleSingle3,
      ],
      [
        "repository-single-shot-04",
        "Complimentary Single Shot 04",
        sampleSingle4,
      ],
      [
        "repository-single-shot-05",
        "Complimentary Single Shot 05",
        sampleSingle5,
      ],
    ] as const).map(([id, name, image], index) => ({
      id,
      name,
      category: "Repository sample",
      packageType: "Single Shots (Freebies)",
      eventType: "Other",
      image,
      status: "active" as const,
      featured: index === 4,
      order: 30 + index,
    })),
  ],
  feedback: [],
  areas: [
    {
      id: "qc",
      city: "Quezon City",
      area: "",
      fee: 0,
      notes: "Free transportation",
      status: "active",
    },
    {
      id: "manila",
      city: "Manila",
      area: "",
      fee: 0,
      notes: "Free transportation",
      status: "active",
    },
    {
      id: "pasig",
      city: "Pasig",
      area: "",
      fee: 0,
      notes: "Free transportation",
      status: "active",
    },
    {
      id: "antipolo-upper",
      city: "Antipolo",
      area: "Upper",
      fee: 300,
      notes: "Fee starts at listed amount",
      status: "active",
    },
    {
      id: "cavite",
      city: "Cavite",
      area: "",
      fee: 300,
      notes: "Final fee depends on venue",
      status: "active",
    },
  ],
  blocked: [
    {
      id: "maintenance-2026-10-05",
      date: "2026-10-05",
      allDay: true,
      startTime: "",
      endTime: "",
      reason: "Equipment maintenance",
    },
  ],
  terms:
    "Booking requests are subject to availability and become confirmed only after review and payment of the required reservation deposit.\n\nRescheduling is subject to availability. Please notify Perfect Shots Photobooth PH at least five days before the event.\n\nThe client is responsible for providing safe venue access, power, and an appropriate setup area.",
  accounts: [
    {
      id: "primary-admin",
      name: "Perfect Shots Admin",
      email: "admin@perfectshots.ph",
      role: "Super Admin",
      status: "active",
      lastActive: "Current session",
    },
  ],
  settings: {
    businessName: "Perfect Shots Photobooth PH",
    email: "admin@perfectshots.ph",
    phone: "",
    facebook: "",
    bookingLeadDays: 5,
    operatingHours: "Monday–Sunday, by confirmed schedule",
    paymentInstructions:
      "Payment instructions are provided after the booking request is reviewed.",
    notifications: true,
  },
}

export function loadAdminData(): AdminData {
  if (typeof window === "undefined") return defaultAdminData
  try {
    const stored = window.localStorage.getItem(ADMIN_DATA_KEY)
    if (!stored) return defaultAdminData
    const parsed = JSON.parse(stored) as Partial<AdminData>
    const storedSamples = parsed.samples || []
    const samples = [
      ...defaultAdminData.samples.map(
        (seed) => storedSamples.find((item) => item.id === seed.id) || seed,
      ),
      ...storedSamples.filter(
        (item) =>
          item.id !== "repository-promo-output-collection" &&
          !defaultAdminData.samples.some((seed) => seed.id === item.id),
      ),
    ]
    return {
      ...defaultAdminData,
      ...parsed,
      samples,
      settings: { ...defaultAdminData.settings, ...parsed.settings },
    }
  } catch {
    return defaultAdminData
  }
}

export function saveAdminData(data: AdminData) {
  window.localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data))
  window.dispatchEvent(new CustomEvent("perfect-shots-data-updated"))
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
