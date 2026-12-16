/* Sample rows for the Resume list page (demo only, made-up people). */

import { initialHrAnswers } from "./candidate-data"

export type StageState = "pending" | "current" | "done" | "failed" | "joined"

/** Stage = only the current / last stage the candidate reached. */
export type Stage = { label: string; state: StageState }

export type ResumeRow = {
  id: string
  date: string
  refNo: string
  name: string
  email: string
  phone: string
  domain: string
  experience: string
  /** native place, from the HR scorecard answer "What is your native place?" */
  location: string
  stage: Stage
  interviewStatus: string
  resumeStatus: string
}

export const resumeRows: ResumeRow[] = [
  {
    id: "anekant",
    date: "16 Dec 2026",
    refNo: "R-015062",
    name: "Anekant Jain",
    email: "anekant.jain@example.com",
    phone: "9800000100",
    domain: "AI/ ML",
    experience: "2-3 Years",
    location: initialHrAnswers.nativePlace,
    stage: { label: "Tech 3", state: "done" },
    interviewStatus: "Conducted",
    resumeStatus: "Shortlisted",
  },
  {
    id: "r2",
    date: "16 Dec 2026",
    refNo: "R-017801",
    name: "Riya Sharma",
    email: "riya.sharma@example.com",
    phone: "9800000101",
    domain: "Content Writing",
    experience: "Fresher",
    location: "Jaipur",
    stage: { label: "Form", state: "pending" },
    interviewStatus: "Pending",
    resumeStatus: "Acknowledge",
  },
  {
    id: "r3",
    date: "16 Dec 2026",
    refNo: "R-017802",
    name: "Karan Mehta",
    email: "karan.mehta@example.com",
    phone: "9800000102",
    domain: "Technical Development",
    experience: "1-2 Years",
    location: "Udaipur",
    stage: { label: "Form", state: "done" },
    interviewStatus: "Pending",
    resumeStatus: "Submitted",
  },
  {
    id: "r4",
    date: "15 Dec 2026",
    refNo: "R-017790",
    name: "Neha Verma",
    email: "neha.verma@example.com",
    phone: "9800000103",
    domain: "UI/ UX and Graphics Designing",
    experience: "3-4 Years",
    location: "Ajmer",
    stage: { label: "HR Round", state: "current" },
    interviewStatus: "Scheduled",
    resumeStatus: "Submitted",
  },
  {
    id: "r5",
    date: "15 Dec 2026",
    refNo: "R-017788",
    name: "Arjun Patel",
    email: "arjun.patel@example.com",
    phone: "9800000104",
    domain: "Technical Development",
    experience: "2-3 Years",
    location: "Bikaner",
    stage: { label: "Tech 1", state: "current" },
    interviewStatus: "Forwarded",
    resumeStatus: "Submitted",
  },
  {
    id: "r6",
    date: "14 Dec 2026",
    refNo: "R-017771",
    name: "Sneha Iyer",
    email: "sneha.iyer@example.com",
    phone: "9800000105",
    domain: "QA Analysts/ QA Tester",
    experience: "4+ Years",
    location: "Pune",
    stage: { label: "Tech 2", state: "failed" },
    interviewStatus: "Conducted",
    resumeStatus: "Rejected",
  },
  {
    id: "r7",
    date: "14 Dec 2026",
    refNo: "R-017765",
    name: "Vikas Rao",
    email: "vikas.rao@example.com",
    phone: "9800000106",
    domain: "Accounting",
    experience: "0-1 Years",
    location: "Kota",
    stage: { label: "HR Round", state: "failed" },
    interviewStatus: "Conducted",
    resumeStatus: "No Openings",
  },
  {
    id: "r8",
    date: "13 Dec 2026",
    refNo: "R-017750",
    name: "Pooja Nair",
    email: "pooja.nair@example.com",
    phone: "9800000107",
    domain: "AI/ ML",
    experience: "2-3 Years",
    location: "Bhopal",
    stage: { label: "Tech 2", state: "current" },
    interviewStatus: "Scheduled",
    resumeStatus: "Submitted",
  },
  {
    id: "r9",
    date: "10 Dec 2026",
    refNo: "R-017702",
    name: "Rahul Gupta",
    email: "rahul.gupta@example.com",
    phone: "9800000108",
    domain: "Technical Development",
    experience: "3-4 Years",
    location: "Jodhpur",
    stage: { label: "Joined", state: "joined" },
    interviewStatus: "Conducted",
    resumeStatus: "Joined",
  },
  {
    id: "r10",
    date: "12 Dec 2026",
    refNo: "R-017733",
    name: "Ananya Singh",
    email: "ananya.singh@example.com",
    phone: "9800000109",
    domain: "Client Communication",
    experience: "1-2 Years",
    location: "Ahmedabad",
    stage: { label: "HR Round", state: "done" },
    interviewStatus: "Conducted",
    resumeStatus: "On Hold",
  },
  {
    id: "r11",
    date: "12 Dec 2026",
    refNo: "R-017729",
    name: "Mohit Kumar",
    email: "mohit.kumar@example.com",
    phone: "9800000110",
    domain: "Cyber Security",
    experience: "Fresher",
    location: "Lucknow",
    stage: { label: "HR Round", state: "failed" },
    interviewStatus: "Not Appeared",
    resumeStatus: "Did Not Appear",
  },
  {
    id: "r12",
    date: "11 Dec 2026",
    refNo: "R-017715",
    name: "Divya Joshi",
    email: "divya.joshi@example.com",
    phone: "9800000111",
    domain: "Digital Marketing/ SEO",
    experience: "4+ Years",
    location: "Delhi",
    stage: { label: "Offer", state: "current" },
    interviewStatus: "Conducted",
    resumeStatus: "Shortlisted",
  },
]
