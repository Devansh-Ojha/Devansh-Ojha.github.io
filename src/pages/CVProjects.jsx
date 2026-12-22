import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";

const projects = [
  {
    eyebrow: "Project 0",
    title: "Becoming Friends with Your Camera",
    description: "Perspective, focal length, zoom, and center of projection exercises.",
    tech: ["Computer Vision", "Camera Perspective"],
    to: "/cvproj/proj0"
  },
  {
    eyebrow: "Project 1",
    title: "Images of the Russian Empire: Colorizing the Prokudin-Gorskii Photo Collection",
    description: "Single-scale alignment, image pyramids, and failure analysis.",
    tech: ["Computer Vision", "Multi-scale Processing"],
    to: "/cvproj/proj1"
  },
  {
    eyebrow: "Project 2",
    title: "Fun with Filters and Frequencies",
    description: "Filters and edges, unsharp masking, hybrid images, and multiresolution blending.",
    tech: ["Computer Vision", "Convolution", "Frequencies", "Blending"],
    to: "/cvproj/proj2"
  },
  {
    eyebrow: "Project 3 · Parts A & B",
    title: "Fun with Flow Models",
    description: "Pretrained flow sampling, image editing, visual anagrams, and MNIST flow matching.",
    tech: ["Computer Vision", "Flow Models"],
    to: "/cvproj/proj3"
  },
  {
    eyebrow: "Project 4 · Parts A & B",
    title: "Image Warping and Mosaicing",
    description: "Image alignment, perspective warping, mosaics, feature matching, and autostitching.",
    tech: ["Computer Vision", "Image Mosaics"],
    to: "/cvproj/proj4-part-a"
  }
];

const CVProjects = () => (
  <main className="relative min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors mb-12">
      <ArrowLeft size={16} /> Back to portfolio
    </Link>
    <div className="mb-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-3">Computer Vision</p>
      <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Computer Vision Projects</h1>
      <p className="text-slate-600 mt-3 max-w-2xl">Selected experiments and builds in visual understanding.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {projects.map((project) => <ProjectCard key={project.to} {...project} />)}
    </div>
  </main>
);

export default CVProjects;
