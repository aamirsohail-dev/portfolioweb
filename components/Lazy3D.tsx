"use client";
import dynamic from "next/dynamic";
const Gallery = dynamic(() => import("./Gallery3D"), { ssr: false });
const Shape = dynamic(() => import("./Shape3D"), { ssr: false });
export const Gallery3D = () => <div className="gallery"><Gallery /></div>;
export const Shape3D = ({ kind }: { kind?: number }) => <div className="shape" aria-hidden="true"><Shape kind={kind} /></div>;
