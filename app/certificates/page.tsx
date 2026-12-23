import { ArrowLeft } from "lucide-react";
import { facts } from "@/components/data";
import { CertificateGallery } from "./gallery";
import "./certificates.css";

const title = "Certificates & awards | " + facts.name;
const description =
  "My education, software development courses, communication training and competition certificates.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/certificates" },
  openGraph: {
    title,
    description,
    url: "/certificates",
    images: ["/social.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/social.jpg"],
  },
};

export default function Certificates() {
  return (
    <main id="main" className="wrap certificates-page">
      <a href="/#credentials" className="link">
        <ArrowLeft /> Back to education
      </a>
      <h1>Certificates &amp; awards</h1>
      <CertificateGallery items={facts.certificates} />
    </main>
  );
}
