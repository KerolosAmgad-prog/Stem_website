import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { notFound } from "next/navigation";
import { products } from "@/data/products";
import { AssetImage } from "@/components/ui/asset-image";

export const generateStaticParams = () => products.map((product) => ({ slug: product.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: products.find((product) => product.slug === slug)?.name ?? "Equipment" };
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  return <>
    <div className="mx-auto max-w-[1296px] px-6 pt-8 md:px-16">
      <Link href="/products" className="inline-flex items-center gap-2 text-[10px] font-semibold text-slate-500"><ArrowLeft size={14} /> All equipment</Link>
      <div className="mt-8 text-[9px] font-semibold uppercase tracking-[.15em] text-blue-700">{product.category} <span className="mx-2 text-slate-300">/</span> {product.brand}</div>
      <div className="grid gap-10 py-6 md:grid-cols-[1fr_.72fr] md:gap-16 md:py-10">
        <div className="relative isolate min-h-[310px] overflow-hidden bg-[linear-gradient(145deg,#193b58,#567282_60%,#a8b6b2)] md:min-h-[500px]"><AssetImage src={product.image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 opacity-30" style={{ backgroundImage: "repeating-linear-gradient(135deg,transparent 0 38px,#ffffff18 39px,transparent 40px)" }} /></div>
        <div className="md:pt-10"><h1 className="font-[family-name:var(--font-display)] text-4xl font-medium leading-tight tracking-[-.055em] text-[#0b2542] md:text-5xl">{product.name}</h1><p className="mt-5 text-sm leading-7 text-slate-500">{product.description}</p>
          <div className="mt-8 border-y border-slate-200 py-5"><span className="text-[9px] font-semibold uppercase tracking-[.15em] text-slate-400">Applications</span><ul className="mt-4 grid gap-3">{product.applications.map((application) => <li key={application} className="flex items-center gap-3 text-xs text-[#29435e]"><Check size={14} className="text-blue-600" />{application}</li>)}</ul></div>
          <p className="mt-6 text-xs leading-6 text-slate-500">EGTS can help you discuss configurations, application requirements and support options for this equipment.</p><Link href="/contact" className="mt-7 inline-flex h-12 items-center gap-8 bg-blue-600 px-5 text-xs font-semibold text-white transition hover:bg-blue-500">Ask our team <ArrowRight size={15} /></Link></div>
      </div>
    </div>
    <section className="bg-[#f3f6f8] px-6 py-16 md:px-16"><div className="mx-auto flex max-w-[1296px] flex-wrap items-center justify-between gap-6"><div><span className="text-[10px] font-semibold uppercase tracking-[.18em] text-blue-700">Have a specific requirement?</span><h2 className="mt-3 text-2xl font-medium text-[#0b2542]">Let’s find the right fit.</h2></div><Link href="/contact" className="inline-flex items-center gap-4 text-xs font-semibold">Talk with EGTS <ArrowRight size={15} className="text-blue-600" /></Link></div></section>
  </>;
}
