import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import project4Data from "../data/project4a-derived.json";

const projectDetails = {
  proj0: {
    label: "Project 0",
    title: "Becoming Friends with Your Camera",
    description: "Perspective, focal length, zoom, and center of projection exercises.",
    tech: "Computer Vision, Camera Perspective"
  },
  proj1: {
    label: "Project 1",
    title: "Images of the Russian Empire: Colorizing the Prokudin-Gorskii Photo Collection",
    description: "Single-scale alignment, image pyramids, and failure analysis.",
    tech: "Computer Vision, Multi-scale Processing"
  },
  proj2: {
    label: "Project 2",
    title: "Fun with Filters and Frequencies",
    description: "Filters and edges, unsharp masking, hybrid images, and multiresolution blending.",
    tech: "Computer Vision, Convolution, Frequencies, Blending"
  },
  proj3: {
    label: "Project 3 · Parts A & B",
    title: "Fun with Flow Models",
    description: "Pretrained flow sampling, image editing, visual anagrams, and MNIST flow matching."
  },
  "proj4-part-a": {
    label: "Project 4 · Parts A & B",
    title: "Image Warping and Mosaicing",
    description: "Computer Vision Project 4, Parts A and B."
  }
};

const Project4MathBlock = ({ latex, fallback, className = "", display = true }) => {
  const fallbackRef = useRef(null);
  const sourceRef = useRef(null);

  useEffect(() => {
    let rendered = false;
    let rendering = false;
    const renderMath = async () => {
      if (rendered || rendering || !sourceRef.current || !fallbackRef.current) return;
      const stylesheet = document.querySelector("link[data-katex-css]");
      if (!window.katex || !window.renderMathInElement || !stylesheet?.sheet) return;
      rendering = true;
      try {
        if (document.fonts?.load) await document.fonts.load("1em KaTeX_Main");
        if (document.fonts?.check && !document.fonts.check("1em KaTeX_Main")) return;
        window.renderMathInElement(sourceRef.current, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
        sourceRef.current.hidden = false;
        fallbackRef.current.hidden = true;
        rendered = true;
      } catch {
        // Keep the readable text fallback visible if KaTeX cannot render.
      } finally {
        rendering = false;
      }
    };

    window.addEventListener("katex-ready", renderMath);
    window.addEventListener("load", renderMath);
    renderMath();
    return () => {
      window.removeEventListener("katex-ready", renderMath);
      window.removeEventListener("load", renderMath);
    };
  }, [latex]);

  return (
    <div className={`project4-math-block ${className}`} role="math" aria-label={fallback}>
      <span ref={fallbackRef} className="project4-math-fallback">{fallback}</span>
      <span ref={sourceRef} hidden>{display ? `$$${latex}$$` : `$${latex}$`}</span>
    </div>
  );
};

const Project4Image = ({ file, alt, caption, imageClassName = "h-56 sm:h-64", basePath = "/cvproj/proj4-part-a", lightbox = false, zoomOnHover = true, rowLabels = null }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const imagePath = `${basePath}/${file}`;
  const image = rowLabels ? (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-stretch gap-2 p-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <div className="flex flex-col justify-around py-1 text-right text-[0.68rem] font-medium leading-tight text-slate-600 sm:text-xs">
        {rowLabels.map((label) => <span key={label}>{label}</span>)}
      </div>
      <img src={imagePath} alt={alt} loading="lazy" className="h-auto w-full bg-slate-50 object-contain" />
    </div>
  ) : (
    <img
      src={imagePath}
      alt={alt}
      loading="lazy"
      className={`w-full ${imageClassName} object-contain bg-slate-50 p-2${zoomOnHover || lightbox ? " cursor-zoom-in" : ""}`}
    />
  );

  return (
    <>
      <figure className={`relative rounded-lg border border-slate-200 bg-white ${zoomOnHover ? "group/zoom overflow-visible" : "overflow-hidden"}`}>
        {lightbox ? (
          <button type="button" onClick={() => setIsZoomed(true)} className="block w-full" aria-label={`Zoom image: ${alt}`}>
            {image}
          </button>
        ) : (
          <a href={imagePath} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${alt}`}>
            {image}
          </a>
        )}
        <figcaption className="border-t border-slate-100 px-3 py-2.5 text-center text-xs font-medium leading-relaxed text-slate-600 sm:px-4">
          {caption}
        </figcaption>
        {zoomOnHover && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] invisible flex items-center justify-center bg-slate-950/70 p-4 opacity-0 transition-opacity duration-150 delay-700 group-hover/zoom:visible group-hover/zoom:opacity-100 sm:p-8">
            <img src={imagePath} alt="" className="max-h-[90vh] max-w-[94vw] object-contain shadow-2xl" />
          </div>
        )}
      </figure>
      {lightbox && isZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed image: ${alt}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 sm:p-8"
          onClick={() => setIsZoomed(false)}
        >
          <button type="button" onClick={() => setIsZoomed(false)} className="absolute right-4 top-4 rounded-full bg-white/15 px-3 py-1 text-2xl text-white hover:bg-white/25" aria-label="Close zoomed image">×</button>
          <img src={imagePath} alt={alt} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </>
  );
};

const homographyLatex = (H) => `H = \\begin{bmatrix} ${H.map((row) => row.join(" & ")).join(" \\\\ ")} \\end{bmatrix}`;

const Project4SystemMatrix = ({ label, text }) => (
  <div className="min-w-0">
    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
    <pre className="project4-matrix project4-matrix-light project4-data-matrix overflow-x-auto rounded-lg px-3 py-3 text-[11px] leading-[1.7] sm:text-[13px]">{text}</pre>
  </div>
);

const Project4MosaicAnalysis = ({ data }) => (
  <article className="project4-data-card mt-4 rounded-lg border p-4 sm:p-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h4 className="text-base font-semibold tracking-tight text-slate-800">{data.title}</h4>
        <p className="mt-1 text-sm text-slate-600">{data.matches} correspondences · A is {data.A.length} × 8</p>
        <p className="mt-1 text-sm font-medium text-slate-600">{data.direction}</p>
      </div>
    </header>
    <details className="project4-data-details mt-4">
      <summary>Show clicked points</summary>
      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
        <table className="project4-data-table w-full text-left text-sm">
          <thead><tr><th scope="col">#</th><th scope="col">Source (x, y)</th><th scope="col">Destination (x′, y′)</th></tr></thead>
          <tbody>{data.src.map((point, index) => (
            <tr key={index}><th scope="row">{index + 1}</th><td>({point[0]}, {point[1]})</td><td>({data.dst[index][0]}, {data.dst[index][1]})</td></tr>
          ))}</tbody>
        </table>
      </div>
    </details>
    <div className="mt-5">
      <h5 className="mb-3 text-sm font-semibold text-slate-800">System of equations</h5>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(180px,0.7fr)]">
        <Project4SystemMatrix label={`Full A (${data.A.length} × 8)`} text={data.AText} />
        <Project4SystemMatrix label={`Full b (${data.b.length} entries)`} text={data.bText} />
      </div>
    </div>
    <div className="mt-5">
      <p className="mb-2 text-sm font-semibold text-slate-800">Recovered homography H</p>
      <Project4MathBlock className="project4-homography-data" latex={homographyLatex(data.H)} fallback={`H = [ ${data.H.map((row) => row.join("  ")).join(" ; ")} ]`} />
    </div>
  </article>
);

const Project4RectificationAnalysis = ({ data }) => (
  <article className="project4-data-card rounded-lg border p-4 sm:p-5">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h4 className="text-base font-semibold tracking-tight text-slate-800">{data.title}</h4>
      <span className="text-sm text-slate-600">4 correspondences · A is 8 × 8</span>
    </header>
    <p className="mb-4 text-sm text-slate-600">Corners map to a {data.dimensions[0]} × {data.dimensions[1]} rectangle.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {[['Source corners', data.sourceCorners], ['Target corners', data.targetCorners]].map(([label, corners]) => (
        <div key={label}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <table className="project4-data-table w-full text-left text-sm">
            <thead><tr><th scope="col">Corner</th><th scope="col">(x, y)</th></tr></thead>
            <tbody>{['TL', 'TR', 'BR', 'BL'].map((corner, index) => (
              <tr key={corner}><th scope="row">{corner}</th><td>({corners[index][0]}, {corners[index][1]})</td></tr>
            ))}</tbody>
          </table>
        </div>
      ))}
    </div>
    <div className="project4-data-details mt-4">
      <p className="text-sm font-semibold text-slate-700">A and b system</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(180px,0.7fr)]">
        <Project4SystemMatrix label="A (8 × 8)" text={data.AText} />
        <Project4SystemMatrix label="b (8 entries)" text={data.bText} />
      </div>
    </div>
    <div className="mt-5">
      <p className="mb-2 text-sm font-semibold text-slate-800">Recovered homography H</p>
      <Project4MathBlock className="project4-homography-data" latex={homographyLatex(data.H)} fallback={`H = [ ${data.H.map((row) => row.join("  ")).join(" ; ")} ]`} />
    </div>
  </article>
);

const Project4PyramidEquations = () => {
  return (
    <Project4MathBlock
      className="project4-pyramid-equations mt-4"
      latex={String.raw`\begin{aligned}
        L_k &= M_k \, L^A_k + (1 - M_k) \, L^B_k, \qquad k = 0,\dots,8\\
        R_8 &= L_8, \qquad R_k = L_k + \mathrm{up}(R_{k+1}), \qquad \text{mosaic} = R_0
      \end{aligned}`}
      fallback={`L_k = M_k L^A_k + (1 - M_k) L^B_k,  k = 0,...,8
R_8 = L_8,  R_k = L_k + up(R_{k+1}),  mosaic = R_0`}
    />
  );
};

const CVProjectDetail = () => {
  const { projectId } = useParams();
  const project = projectDetails[projectId];

  if (!project) {
    return (
      <main className="relative min-h-screen max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-slate-900">Project not found</h1>
        <Link to="/cvproj" className="inline-flex items-center gap-2 mt-6 text-blue-600 font-semibold"><ArrowLeft size={16} /> Back to projects</Link>
      </main>
    );
  }

  if (projectId === "proj0") {
    return (
      <main className="relative min-h-screen max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors mb-10">
          <ArrowLeft size={16} /> Back to Computer Vision projects
        </Link>

        <header className="mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-3">Project 0</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">Becoming Friends with Your Camera</h1>
          <p className="text-lg text-slate-600 leading-relaxed mt-5 max-w-3xl">
            An exploration of perspective, focal length, zoom, and the center of projection through three camera exercises.
          </p>
        </header>

        <div className="space-y-12">
          <section className="bg-white/75 backdrop-blur-sm border border-slate-200/60 rounded-xl p-5 sm:p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-2">Part 1</p>
            <h2 className="text-2xl font-bold text-slate-900">Selfie: The Wrong Way vs. The Right Way</h2>
            <p className="text-slate-600 leading-relaxed mt-4">
             This is a picture of me. From what I noticed, the first picture looks distored while the other one looks way better. From my understand the reason for this is due the distance of object being super close to my camera lense, but when it is far away it more balanced the image appears more even.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              <figure>
                <img src="/img-1783.jpg?v=part1" alt="Close-up selfie portrait" className="w-full rounded-lg" />
                <figcaption className="text-xs text-slate-500 mt-2">IMG_1783: close-up portrait</figcaption>
              </figure>
              <figure>
                <img src="/img-1798.jpg?v=part1" alt="Portrait taken from farther away with zoom" className="w-full rounded-lg" />
                <figcaption className="text-xs text-slate-500 mt-2">IMG_1798: farther away with zoom</figcaption>
              </figure>
            </div>
          </section>

          <section className="bg-white/75 backdrop-blur-sm border border-slate-200/60 rounded-xl p-5 sm:p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-2">Part 2</p>
            <h2 className="text-2xl font-bold text-slate-900">Architectural Perspective Compression</h2>
            <p className="text-slate-600 leading-relaxed mt-4">
              For this part I pictured the building next to the new gateway building right after lecture on tuesday. I noticed when I am closer it was much more detailed and less flat. I believe this is the case due to the noise and camera algorithm smoothing out the photo which makes it look flatter and looses the details. When we are zooming from far it is introducing these noise elements and has to stretch the pixels to make it how we want it to appear and thus more flat.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              <figure>
                <img src="/img-1729.jpg" alt="Building photographed from farther away with zoom" className="w-full rounded-lg" />
                <figcaption className="text-xs text-slate-500 mt-2">IMG_1729: farther away with zoom</figcaption>
              </figure>
              <figure>
                <img src="/img-1732.jpg" alt="Building photographed closer without zoom" className="w-full rounded-lg" />
                <figcaption className="text-xs text-slate-500 mt-2">IMG_1732: closer without zoom</figcaption>
              </figure>
            </div>
          </section>

          <section className="bg-white/75 backdrop-blur-sm border border-slate-200/60 rounded-xl p-5 sm:p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-2">Part 3</p>
            <h2 className="text-2xl font-bold text-slate-900">The Dolly Zoom</h2>
            <p className="text-slate-600 leading-relaxed mt-4">
              For my dolly zoom I picked this Oat milk bottle, I used around 9 images to get this done, as you can see it appears like dolly zoom. To achieve this I kept the subject in same position and kept moving the camera back and zooming in to keep it the same size and position in the pictures i took.  The background appears to move forward and looks like it is changing distance. One thing I noticed is how my gif looses quality looks less sharp.
            </p>
            <img src="/dolly-zoom.gif" alt="Dolly zoom animation of an oat carton" className="w-full max-w-xl mx-auto rounded-lg mt-6" />
          </section>
        </div>

        <div className="mt-10 pt-5 border-t border-slate-200 text-sm text-slate-500"><span className="font-semibold text-slate-700">Tools:</span> Smartphone camera, zoom, still-image sequence, animated GIF</div>
      </main>
    );
  }

  if (projectId === "proj4-part-a") {
    const photoSets = [
      { title: "Set 1 · Church-like structure", images: [["church-1.webp", "First view of the church-like structure covered in graffiti and paintings", "View 1"], ["church-2.webp", "Overlapping second view of the church-like structure covered in graffiti and paintings", "View 2"]] },
      { title: "Set 2 · Undergraduate and Pimentel-like buildings", images: [["building-1.webp", "First view of the newly constructed Undergraduate Academic Building and nearby Pimentel-like building", "View 1"], ["building-2.webp", "Overlapping second view of the newly constructed Undergraduate Academic Building and nearby Pimentel-like building", "View 2"]] },
      { title: "Set 3 · Unit 3 courtyard, Priestley Hall, and Bear Market", images: [["interior-1.webp", "First view from the Unit 3 courtyard, Priestley Hall, and Bear Market photo set", "View 1"], ["interior-2.webp", "Overlapping second view from the Unit 3 courtyard, Priestley Hall, and Bear Market photo set", "View 2"]] }
    ];
    const correspondenceSets = [
      { images: [["church-matches-a.webp", "Church image with numbered point correspondences", "Reference image"], ["church-matches-b.webp", "Second church image with matching numbered point correspondences", "Image to align"]] },
      { images: [["building-matches-a.webp", "Academic building reference image with 13 numbered correspondences", "Reference image"], ["building-matches-b.webp", "Second academic building image with the same numbered correspondences", "Image to align"]] },
      { images: [["interior-matches-a.webp", "Unit 3 courtyard image with manually marked point correspondences", "Reference image"], ["interior-matches-b.webp", "Second Unit 3 courtyard image with manually marked point correspondences", "Image to align"]] }
    ];
    const rectifications = [
      { title: "Poster in my room", source: ["rectification-poster-source.webp", "Poster in Devansh's room before rectification"], nearest: ["poster-nearest.png", "Poster in Devansh's room rectified with nearest-neighbor interpolation"], bilinear: ["poster-bilinear.png", "Poster in Devansh's room rectified with bilinear interpolation"], points: ["poster-points.png", "Poster with the four selected corner points marked"], nearestCloseup: ["poster-nearest-closeup.png", "Poster rectification detail using nearest-neighbor interpolation"], bilinearCloseup: ["poster-bilinear-closeup.png", "Poster rectification detail using bilinear interpolation"] },
      { title: "Wheelchair sign next to the elevator", source: ["rectification-sign-source.webp", "Wheelchair sign next to the elevator before rectification"], nearest: ["sign-nearest.png", "Wheelchair sign next to the elevator rectified with nearest-neighbor interpolation"], bilinear: ["sign-bilinear.png", "Wheelchair sign next to the elevator rectified with bilinear interpolation"], points: ["wheelchair-points.png", "Wheelchair sign with the four selected corner points marked"], nearestCloseup: ["sign-nearest-closeup.png", "Wheelchair sign rectification detail using nearest-neighbor interpolation"], bilinearCloseup: ["sign-bilinear-closeup.png", "Wheelchair sign rectification detail using bilinear interpolation"] }
    ];
    const mosaics = [
      { title: "Mosaic 1 · Church-like structure", sources: [["church-1.webp", "Church source photograph, view 1", "Source 1"], ["church-2.webp", "Church source photograph, view 2", "Source 2"]], result: ["mosaic-church.webp", "Blended mosaic of the church-like structure covered in graffiti and paintings"] },
      { title: "Mosaic 2 · Undergraduate and Pimentel-like buildings", sources: [["building-1.webp", "Undergraduate building source photograph, view 1", "Source 1"], ["building-2.webp", "Undergraduate building source photograph, view 2", "Source 2"]], result: ["mosaic-building.webp", "Blended mosaic of the Undergraduate Academic Building and neighboring building"] },
      { title: "Mosaic 3 · Unit 3 courtyard", sources: [["interior-1.webp", "Unit 3 courtyard source photograph, view 1", "Source 1"], ["interior-2.webp", "Unit 3 courtyard source photograph, view 2", "Source 2"]], result: ["mosaic-interior.webp", "Blended mosaic of the Unit 3 courtyard at night"] }
    ];
    return (
      <main id="project4-top" className="project4-page relative min-h-screen">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-light text-slate-600 hover:text-blue-600 transition-colors mb-10">
            <ArrowLeft size={16} /> Back to Computer Vision projects
          </Link>

          <article className="max-w-none">
            <header className="mb-10 pb-6 border-b border-slate-200">
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-blue-600 mb-4">Project 4 · Parts A & B</p>
              <h1 className="mt-2 text-[clamp(2.25rem,4vw,5rem)] font-light leading-[0.92] tracking-[-0.06em] text-slate-800">
                Image Warping and Mosaicing
              </h1>
              <p className="mt-5 max-w-3xl text-[clamp(0.98rem,1.2vw,1.1rem)] font-light leading-[1.7] text-slate-600">
                I estimate projective transforms from image correspondences, rectify planar scenes, and combine overlapping photographs into panoramas.
              </p>
            </header>
            <nav aria-label="Project sections" className="project4-nav -mx-4 mb-8 flex flex-wrap gap-2 px-4 py-3 text-xs font-medium sm:-mx-6 sm:px-6">
              {[
                ["A.1 Photograph pairs", "proj4-a1"],
                ["A.2 Homographies", "proj4-a2"],
                ["A.3 Warping", "proj4-a3"],
                ["A.4 Mosaics", "proj4-a4"],
                ["B.1 Harris corners", "proj4-b1"],
                ["B.2 Feature descriptors", "proj4-b2"],
                ["B.3 Feature matching", "proj4-b3"],
                ["B.4 RANSAC", "proj4-b4"]
              ].map(([label, sectionId]) => (
                <a key={sectionId} href={`#${sectionId}`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 transition-colors hover:border-blue-300 hover:text-blue-700">{label}</a>
              ))}
            </nav>

            <div className="space-y-8 sm:space-y-10">
              <section id="proj4-a1" className="project4-section scroll-mt-24 rounded-xl border p-4 sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-blue-600">A.1 / Photograph pairs</p>
                  <h2 className="mt-2 text-2xl font-light tracking-[-0.04em] text-slate-900">Overlapping views</h2>
                  <div className="mt-2 max-w-3xl space-y-2 text-sm font-light leading-[1.7] text-slate-600">
                    <p>In my first image set, I took pictures of a church-like structure covered in graffiti and paintings. For my second set, it shows the newly constructed undergraduate building next to a Pimentel lookalike building.</p>
                    <p>For the third set of pictures, it shows Unit 3 courtyard at nighttime, and I took pictures of Priestley Hall and the Bear Market.</p>
                    <p>To capture all the images, I kept the camera’s center of projection fixed and rotated it between shots, with the amount of overlap between the pictures as recommended in the spec (mine is around 50–65%). This allows me to capture the transformation for each pair as a homography.</p>
                    <p>I also made sure to shoot the photos close together in time so the lighting stayed similar.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {photoSets.map(({ title, images }) => (
                    <div key={title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                      <h3 className="mb-3 text-sm font-medium text-slate-800">{title}</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {images.map(([file, alt, caption]) => <Project4Image key={file} file={file} alt={alt} caption={caption} imageClassName="h-56 sm:h-64" />)}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section id="proj4-a2" className="project4-section scroll-mt-24 rounded-xl border p-4 sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-blue-600">A.2 / Recover homographies</p>
                  <h2 className="mt-2 text-2xl font-light tracking-[-0.04em] text-slate-900">Matched points and projective transforms</h2>
                  <p className="mt-2 max-w-3xl text-sm font-light leading-relaxed text-slate-600">
                    Numbered labels identify the same feature in both images. Each point pair contributes two equations for the eight free homography parameters; the overdetermined systems are solved by least squares, with the final matrix entry fixed to 1.
                  </p>
                  <p className="mt-2 max-w-3xl text-sm font-light leading-relaxed text-slate-600">
                    I picked more than the minimum number of points (18, 13, and 17) because, when there are fewer points, a couple of pixels of error in a point can change H a lot.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">How computeH works</p>
                  <p className="mt-3 text-sm font-light leading-[1.7] text-slate-600">
                    The <code className="rounded bg-white px-1 py-0.5 font-mono text-xs text-slate-800">computeH</code> function takes matching point lists from the two images and returns the 3 × 3 homography H. For a source point (x, y) and its match (x′, y′), the mapping is written as two linear equations in the eight unknown homography parameters:
                  </p>
                  <div className="mt-4 space-y-4 text-sm font-light leading-[1.7] text-slate-600">
                    <Project4MathBlock className="project4-equation" latex="\begin{aligned} x a + y b + c - x x' g - y x' h &= x' \\ x d + y e + f - x y' g - y y' h &= y' \end{aligned}" fallback="x a + y b + c − x x′ g − y x′ h = x′\nx d + y e + f − x y′ g − y y′ h = y′" />
                    <p>The unknown parameter vector is:</p>
                    <Project4MathBlock latex="\mathbf{h} = [a, b, c, d, e, f, g, h]^T" fallback="h = [a, b, c, d, e, f, g, h]ᵀ" />
                    <p>Stacking the two rows from every matched point gives the system below.</p>
                    <p>Stacking the equations from n point pairs gives a matrix A with 2n rows and 8 columns, and a vector b with 2n entries. Together they form the linear system, where h is the vector of the eight unknowns and b is the vector of target coordinates.</p>
                    <p>With more than four point pairs, the system is overdetermined, so we solve for the least-squares estimate (thanks EECS 127).</p>
                    <Project4MathBlock latex="A\mathbf{h} = \mathbf{b}, \qquad A \in \mathbb{R}^{2n \times 8}, \quad \mathbf{b} \in \mathbb{R}^{2n}" fallback="A h = b,    A in R^(2n × 8),    b in R^(2n)" />
                    <Project4MathBlock latex="\mathbf{h} = (A^T A)^{-1} A^T \mathbf{b}" fallback="h = (AᵀA)⁻¹Aᵀb" />
                    <p>We then place those eight values into:</p>
                    <Project4MathBlock latex="H = \begin{bmatrix} a & b & c \\ d & e & f \\ g & h & 1 \end{bmatrix}" fallback="H = [[a, b, c], [d, e, f], [g, h, 1]]" />
                  </div>
                </div>
                <div className="mt-5 space-y-6">
                  {correspondenceSets.map(({ images }, index) => {
                    const data = project4Data.mosaics[index];
                    return (
                      <div key={data.title}>
                        <div className="rounded-lg border border-slate-200 p-3 sm:p-4">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-slate-800">{data.title}</h3>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">{data.matches} correspondences</span>
                          </div>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {images.map(([file, alt, caption]) => <Project4Image key={file} file={file} alt={alt} caption={caption} imageClassName="h-56 sm:h-64" />)}
                          </div>
                        </div>
                        <Project4MosaicAnalysis data={data} />
                      </div>
                    );
                  })}
                </div>
                <div className="project4-subsection mt-6 space-y-5 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-base font-semibold tracking-tight text-slate-800">Rectification systems</h3>
                  {project4Data.rectifications.map((data) => <Project4RectificationAnalysis key={data.title} data={data} />)}
                </div>
              </section>

              <section id="proj4-a3" className="project4-section scroll-mt-24 rounded-xl border p-4 sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-blue-600">A.3 / Warp the images</p>
                  <h2 className="mt-2 text-2xl font-light tracking-[-0.04em] text-slate-900">Rectification and resampling</h2>
                  <p className="mt-2 max-w-3xl text-sm font-light leading-relaxed text-slate-600">
                    For the rectification, I picked two images: one is from a poster in my room, and the other is the wheelchair sign next to the elevator.
                  </p>
                </div>
                <div className="space-y-5">
                  {rectifications.map(({ title, source, nearest, bilinear, points, nearestCloseup, bilinearCloseup }) => (
                    <div key={title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
                      <h3 className="mb-3 text-sm font-medium text-slate-800">{title}</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Project4Image file={source[0]} alt={source[1]} caption="Input" imageClassName="h-56 sm:h-64" />
                        <Project4Image file={nearest[0]} alt={nearest[1]} caption="Nearest neighbor" imageClassName="h-56 sm:h-64" />
                        <Project4Image file={bilinear[0]} alt={bilinear[1]} caption="Bilinear" imageClassName="h-56 sm:h-64" />
                      </div>
                      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.2fr)]">
                        <div>
                          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Selected corner points</h4>
                          <Project4Image file={points[0]} alt={points[1]} caption="Points used for rectification" imageClassName="h-72 sm:h-80" />
                        </div>
                        <div>
                          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Interpolation close-ups</h4>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Project4Image file={nearestCloseup[0]} alt={nearestCloseup[1]} caption="Nearest neighbor close-up" imageClassName="h-48 sm:h-60" />
                            <Project4Image file={bilinearCloseup[0]} alt={bilinearCloseup[1]} caption="Bilinear close-up" imageClassName="h-48 sm:h-60" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 max-w-3xl text-sm font-light leading-[1.7] text-slate-600">
                  For bilinear and nearest-neighbor interpolation, I made sure to use inverse warping. This means that for every pixel in the output, I use H<sup>−1</sup> and then use that to find where it came from in the source. This ensures that there are no holes in the final image. Also, the pixels that go outside the source image get an alpha of 0.
                </p>
                <div className="project4-subsection mt-6 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">Nearest neighbor vs. bilinear interpolation</h3>
                  <div className="mt-4 space-y-3 text-sm font-light leading-[1.7] text-slate-600">
                    <p>When I looked at bilinear, it gave better-looking results. This is because it averages the four pixels around a point. This gets rid of jagged-looking edges, but it makes the result look a bit soft. In nearest neighbor, every output pixel copies a single source pixel, so straight edges (as seen in the close-ups of the signs and the poster) come out jagged and uneven.</p>
                    <p>In terms of speed, nearest neighbor was faster because it uses one lookup per output pixel, and bilinear was slower because it needs four lookups and a weighted sum per color channel. For my images, it took 7.74 s versus 12.42 s for bilinear on the poster (about 1.6× slower), and 10.67 s versus 21.85 s on the sign (about 2.0× slower). For the next part in mosaic reconstruction, I chose to go with bilinear for this reason.</p>
                  </div>
                  <table className="project4-timing mt-4 w-full table-fixed text-left text-sm">
                    <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-wider">Rectification timing</caption>
                    <colgroup><col className="w-[34%]" /><col className="w-[33%]" /><col className="w-[33%]" /></colgroup>
                    <thead><tr><th scope="col">Image</th><th scope="col">Nearest neighbor</th><th scope="col">Bilinear</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">Poster</th><td>7.74 seconds</td><td>12.42 seconds</td></tr>
                      <tr><th scope="row">Wheelchair sign</th><td>10.67 seconds</td><td>21.85 seconds</td></tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section id="proj4-a4" className="project4-section scroll-mt-24 rounded-xl border p-4 sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-blue-600">A.4 / Blend the images</p>
                  <h2 className="mt-2 text-2xl font-light tracking-[-0.04em] text-slate-900">Three image mosaics</h2>
                  <div className="mt-3 max-w-4xl space-y-3 text-sm font-light leading-[1.7] text-slate-600">
                    <p>To do the mosaic part of the project, I first computed a homography, H, from the correspondences. One image is the reference and stays unwarped, and then I warp the other into the reference’s frame with bilinear inverse warping. This is because, as I noticed from the previous part, bilinear, even though slower, produced better results for my images, which were without jagged edges.</p>
                    <p>I then computed the size of the combined canvas from the warped images’ bounding box and the reference image’s extent, and then placed both on it, based on the offsets I got from my computation.</p>
                    <p>Along with that, before doing blending, I filled any empty pixels in one image with the pixels from the other image. This makes sure the black empty area wouldn’t get blurred in and darken the seam.</p>
                    <p>I then blended with an 8-level Laplacian pyramid using the warped images’ mask as the blend mask. The mask is then downsampled along with the images so that the low frequencies blend over a wider part of the images and high frequency over a narrower one, like the multiresolution blending from Project 2. This helped me smoothen the edges for the image.</p>
                    <Project4PyramidEquations />
                  </div>
                </div>
                <div className="space-y-5">
                  {mosaics.map(({ title, sources: pair, result }) => (
                    <article key={title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
                      <h3 className="mb-3 text-sm font-medium text-slate-800">{title}</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {pair.map(([file, alt, caption]) => <Project4Image key={file} file={file} alt={alt} caption={caption} imageClassName="h-56 sm:h-64" />)}
                      </div>
                      <div className="mt-3 sm:mx-auto sm:max-w-3xl">
                        <Project4Image file={result[0]} alt={result[1]} caption="Blended result" imageClassName="h-64 sm:h-80" />
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="project4-section rounded-xl border p-4 sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-blue-600">Project 4 · Part B</p>
                  <h2 className="mt-2 text-2xl font-light tracking-[-0.04em] text-slate-900">Feature Matching for Autostitching</h2>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">
                    The overarching goal in this part of the project was to pick the points algorithmically or automatically using the paper “Multi-Image Matching using Multi-Scale Oriented Patches” and get better mosaic results for my images. This allows me to construct better mosaics, which are less prone to human error compared to Part A. I use Harris corner detection, feature descriptors, feature matching, and RANSAC to achieve this.
                  </p>
                </div>
                <div id="proj4-b1" className="project4-subsection scroll-mt-24 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">B.1: Harris Corner Detection</h3>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">
                    For the first task, I used the Python file called “Harris.py” given to us. The code computes the Harris corner response image using the scikit-image library to measure the strength of the corners. Then it keeps local maxima and discards corners within 20 pixels of the border. Harris corners near the edge are discarded, and the coordinates of the remaining corners are returned. A 2D array containing the H value of every pixel is also returned.
                  </p>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">
                    What Harris does is get the image gradients around each pixel and fuse them. This gives us a corner-strength score. This score is higher when the image changes strongly in both directions and is low in flat regions of the input.
                  </p>
                  <p className="mt-4 text-sm font-medium text-slate-700">Here are the images with Harris corners:</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {[
                      ["AllHarrisImg1.png", "Church Building Image 1 with Harris corners", "Church Building · Image 1"],
                      ["AllHarrisImg2.png", "Church Building Image 2 with Harris corners", "Church Building · Image 2"],
                      ["AllHarrisImg3.png", "Undergraduate Building Image 1 with Harris corners", "Undergraduate Building · Image 1"],
                      ["AllHarrisImg4.png", "Undergraduate Building Image 2 with Harris corners", "Undergraduate Building · Image 2"],
                      ["AllHarrisImg5.png", "BearMarket Unit 3 at night Image 1 with Harris corners", "BearMarket Unit 3 at night · Image 1"],
                      ["AllHarrisImg6.png", "BearMarket Unit 3 at night Image 2 with Harris corners", "BearMarket Unit 3 at night · Image 2"]
                    ].map(([file, alt, caption]) => (
                      <Project4Image key={file} file={file} alt={alt} caption={caption} imageClassName="h-56 sm:h-64" basePath="/cvproj/proj4-part-b" />
                    ))}
                  </div>
                  <div className="mt-5 overflow-x-auto">
                    <table className="project4-timing w-full table-fixed text-left text-sm">
                      <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-wider">Number of Harris corners</caption>
                      <thead><tr><th scope="col">Image</th><th scope="col">Number of points</th></tr></thead>
                      <tbody>
                        <tr><th scope="row">Church Building Image 1</th><td>31331</td></tr>
                        <tr><th scope="row">Church Building Image 2</th><td>32432</td></tr>
                        <tr><th scope="row">Undergraduate Building Image 1</th><td>29762</td></tr>
                        <tr><th scope="row">Undergraduate Building Image 2</th><td>30877</td></tr>
                        <tr><th scope="row">BearMarket Unit 3 at night Image 1</th><td>30785</td></tr>
                        <tr><th scope="row">BearMarket Unit 3 at night Image 2</th><td>30734</td></tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="project4-subsection mt-6 rounded-lg border p-4 sm:p-5">
                    <h4 className="text-base font-medium tracking-tight">Adaptive Non-Maximal Suppression (ANMS)</h4>
                    <div className="mt-3 max-w-4xl space-y-3 text-sm font-light leading-[1.7] text-slate-600">
                      <p>After this, I implemented the ANMS (Adaptive Non-Maximal Suppression) function, and the key idea behind it is that if I just keep the x amount of corners with the highest Harris strength, most of them will be in highly textured areas. This can be the tree in my image or the grid of windows. But the big, flat areas like the sky and the wall wouldn’t get anything, and this is important because I need them to be spread out; otherwise, they would be concentrated in an area and therefore result in a bad mosaic. To tackle this problem, the paper suggests that a corner should be kept if it is the strongest one in the region. The size is picked adaptively instead of being fixed. Using the formula from the paper:</p>
                      <div className="project4-math-block project4-equation" role="math" aria-label="r sub i equals the minimum of the distance between x sub i and x sub j, over j satisfying f of x sub i is less than c robust times f of x sub j">
                        <div className="flex min-w-max flex-col items-center justify-center gap-1 font-serif text-lg text-slate-800 sm:text-xl">
                          <div className="flex items-center justify-center gap-3">
                            <span className="italic">r<sub>i</sub></span>
                            <span>=</span>
                            <span className="inline-flex flex-col items-center leading-none">
                              <span>min</span>
                              <span className="mt-1 whitespace-nowrap text-[0.58em] leading-tight not-italic">
                                j: <i>f</i>(<i>x</i><sub>i</sub>) &lt; <i>c</i><sub>robust</sub> · <i>f</i>(<i>x</i><sub>j</sub>)
                              </span>
                            </span>
                            <span className="italic">|x<sub>i</sub> − x<sub>j</sub>|</span>
                          </div>
                        </div>
                      </div>
                      <p>f is the Harris corner strength, and x<sub>i</sub> is the pixel location of corner i. It looks at all corners and then, for the ones that are stronger than corner i, takes the distance to the nearest one (this is r<sub>i</sub>).</p>
                      <p>I sort the corners by r<sub>i</sub> and keep the 500 points with the largest value. Think of them as the small regional points that are the strongest. This is also vital to do because otherwise plain Harris would give me all the points on the trees or one concentrated area (a window corner is another example), which would thus ruin our mosaic construction. I also used c<sub>robust</sub> = 0.9 so that the neighbor only overshadows the corner if it is about 10% more powerful/stronger.</p>
                    </div>
                    <div className="mt-4 space-y-5">
                      {[
                        ["Church Building", [
                          ["Image 1", "anms-points-06.png", "strongest-500-church-01.png"],
                          ["Image 2", "anms-points-05.png", "strongest-500-church-02.png"]
                        ]],
                        ["Undergraduate Building", [
                          ["Image 1", "anms-points-03.png", "strongest-500-undergraduate-01.png"],
                          ["Image 2", "anms-points-04.png", "strongest-500-undergraduate-02.png"]
                        ]],
                        ["BearMarket Unit 3 at night", [
                          ["Image 1", "anms-points-01.png", "strongest-500-bear-market-01.png"],
                          ["Image 2", "anms-points-02.png", "strongest-500-bear-market-02.png"]
                        ]]
                      ].map(([scene, views]) => (
                        <section key={scene} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                          <h5 className="mb-3 text-sm font-medium text-slate-800">{scene}</h5>
                          <div className="space-y-4">
                            {views.map(([view, anmsFile, strongestFile]) => (
                              <div key={view}>
                                <h6 className="mb-2 text-center text-xs font-medium text-slate-600">{view}</h6>
                                <div className="grid gap-3 sm:grid-cols-2">
                                  <Project4Image file={anmsFile} alt={`${scene}, ${view}, ANMS 500 points`} caption="ANMS · 500 points" imageClassName="h-56 sm:h-64" basePath="/cvproj/proj4-part-b" />
                                  <Project4Image file={strongestFile} alt={`${scene}, ${view}, strongest 500 points without ANMS`} caption="Strongest 500 · no ANMS" imageClassName="h-56 sm:h-64" basePath="/cvproj/proj4-part-b" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                </div>
                <article id="proj4-b2" className="project4-subsection mt-6 scroll-mt-24 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">B.2: Feature Descriptor Extraction</h3>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">
                    Now, in this task, I take the ANMS corner and then blur the grayscale image with a Gaussian function, keeping sigma at 2. Then I take the 8 × 8 patch with spacing of 5 pixels, which covers the 40 × 40 window around the corner. The reason for the Gaussian blur is that sampling can cause aliasing, and it makes the descriptor less prone to that. Then, to complete the process, I use a mean of 0 and a standard deviation of 1, so it ignores the brightness and contrast changes (bias/gain) between the pictures.
                  </p>
                  <div className="mt-4 space-y-4">
                    {[
                      ["Church Building", "feature-descriptor-patches.png"],
                      ["Undergraduate Building", "feature-descriptor-patches-02.png"],
                      ["BearMarket Unit 3 at night", "feature-descriptor-patches-03.png"]
                    ].map(([scene, file]) => (
                      <div key={file} className="sm:mx-auto sm:max-w-4xl">
                        <Project4Image file={file} alt={`${scene} feature descriptor examples`} caption={`${scene} · Feature descriptors`} rowLabels={["40×40 window", "8×8 descriptor"]} basePath="/cvproj/proj4-part-b" />
                      </div>
                    ))}
                  </div>
                </article>
                <article id="proj4-b3" className="project4-subsection mt-4 scroll-mt-24 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">B.3: Feature Matching</h3>
                  <div className="mt-3 max-w-4xl space-y-3 text-sm font-light leading-[1.7] text-slate-600">
                    <p>In this task, for each pair of pictures, I find the squared distance to every descriptor in the other image in the pair. I then find the nearest (1-NN) and second nearest (2-NN). I keep a match only if:</p>
                    <div className="project4-math-block project4-equation" role="math" aria-label="e one nearest neighbor divided by e two nearest neighbors is less than t">
                      <div className="flex items-center justify-center gap-3 font-serif text-xl text-slate-800 sm:text-2xl">
                        <span className="inline-flex flex-col items-center leading-tight">
                          <span><i>e</i><sub>1NN</sub></span>
                          <span className="w-full border-t border-slate-500" />
                          <span><i>e</i><sub>2NN</sub></span>
                        </span>
                        <span>&lt; <i>t</i></span>
                      </div>
                    </div>
                    <p>The threshold value I picked was 0.53. The 1-NN error alone is a poor test, because the paper shows that correct and incorrect matches overlap too much on it. The calculation works because a correct match should be much better than the next point.</p>
                    <p>Incorrect matches are rare below a ratio of about 0.4 and become more common than correct ones above about 0.7, so I picked 0.53 to stay safely below that.</p>
                    <p>Match count was as follows:</p>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="project4-timing w-full table-fixed text-left text-sm">
                      <thead><tr><th scope="col">Image pair</th><th scope="col">Matches</th></tr></thead>
                      <tbody>
                        <tr><th scope="row">Church Building</th><td>103 matches</td></tr>
                        <tr><th scope="row">Undergraduate Building</th><td>82 matches</td></tr>
                        <tr><th scope="row">BearMarket Unit 3 at night</th><td>144 matches</td></tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-4 space-y-4">
                    {[
                      ["matches-church.png", "Church Building feature matches", "Church Building · Feature matches"],
                      ["matches-undergraduate-building.png", "Undergraduate Building feature matches", "Undergraduate Building · Feature matches"],
                      ["matches-bear-market.png", "BearMarket Unit 3 at night feature matches", "BearMarket Unit 3 at night · Feature matches"]
                    ].map(([file, alt, caption]) => (
                      <div key={file} className="sm:mx-auto sm:max-w-4xl">
                        <Project4Image file={file} alt={alt} caption={caption} imageClassName="h-64 sm:h-80" basePath="/cvproj/proj4-part-b" />
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">In my observation, I noticed that the lines were mostly parallel because of the way we took pictures in Part A.1. The steep diagonals are wrong matches, mostly on repeated texture.</p>
                </article>
                <article id="proj4-b4" className="project4-subsection mt-4 scroll-mt-24 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">B.4: RANSAC for Robust Homography</h3>
                  <div className="mt-3 max-w-4xl space-y-3 text-sm font-light leading-[1.7] text-slate-600">
                    <p>In this task, I built a 4-point RANSAC algorithm that was taught in the lecture and discussion. From the previous test, there were a few wrong matches. Why do we care about this? Because a single bad match can ruin the homography.</p>
                    <p>In my algorithm, in every iteration of 3000 runs, it picks 4 random matches and computes a homography on them. Then I use that to warp every image-1 point with that homography and measure its distance to its matched point in image 2 (for each mosaic pair). Then I count the matches within 4 pixels as my inliers, while trying to keep the homography with the most inliers. When the 3000 iterations finishes, I get the homography using all the inliers of the best one I found. I used a 4-pixel inlier threshold because Harris corners are only accurate to about 1 to 3 pixels. This means that a match does not land exactly on its partner, while matches off by more than a few pixels are likely wrong.</p>
                    <p>The RANSAC kept the following inliers out of the matches that passed the test.</p>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="project4-timing w-full table-fixed text-left text-sm">
                      <thead><tr><th scope="col">Image pair</th><th scope="col">Inliers / matches</th><th scope="col">Inlier rate</th></tr></thead>
                      <tbody>
                        <tr><th scope="row">Church Building</th><td>91 of 103</td><td>88%</td></tr>
                        <tr><th scope="row">Undergraduate Building</th><td>56 of 82</td><td>68%</td></tr>
                        <tr><th scope="row">BearMarket Unit 3 at night</th><td>89 of 144</td><td>62%</td></tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">I also tried t = 0.65, which gave more matches but also less inlier rate with noticeably more wrong matches on all the image pairs.</p>
                  <div className="mt-3 overflow-x-auto">
                    <table className="project4-timing w-full table-fixed text-left text-sm">
                      <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-wider">Results using t = 0.65</caption>
                      <thead><tr><th scope="col">Pair</th><th scope="col">Matches</th><th scope="col">Inliers</th><th scope="col">Inlier rate</th></tr></thead>
                      <tbody>
                        <tr><th scope="row">Church</th><td>127</td><td>99</td><td>78%</td></tr>
                        <tr><th scope="row">Undergraduate Building</th><td>113</td><td>71</td><td>63%</td></tr>
                        <tr><th scope="row">BearMarket Unit 3 at night</th><td>175</td><td>101</td><td>58%</td></tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">In all the pairs, most matches were horizontal lines connecting the same point in both pictures. Most of the matches agreed with a single homography. RANSAC rejected the rest as outliers. As can be seen, the Church Building pair had the highest inlier rate, so its matches were the cleanest.</p>
                  <p className="mt-4 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">Note: I had to reorient my Part A mosaics, so they may look different from how they appeared in Part A.</p>
                  <div className="mt-4 space-y-5">
                    {[
                      ["Church Building", "auto-church.png", "nonauto-church.png"],
                      ["Undergraduate Building", "auto-undergraduate-building.png", "nonauto-undergraduate-building.png"],
                      ["BearMarket Unit 3 at night", "auto-bear-market.png", "nonauto-bear-market.png"]
                    ].map(([title, autoFile, nonAutoFile]) => (
                      <section key={title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                        <h4 className="mb-3 text-sm font-medium text-slate-800">{title}</h4>
                        <div className="space-y-3">
                          <Project4Image file={autoFile} alt={`${title}, AutoRANSAC mosaic`} caption="AutoRANSAC mosaic" imageClassName="h-80 sm:h-96" basePath="/cvproj/proj4-part-b" lightbox />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Project4Image file={autoFile} alt={`${title}, Auto result comparison`} caption="Auto" imageClassName="h-64 sm:h-80" basePath="/cvproj/proj4-part-b" lightbox />
                            <Project4Image file={nonAutoFile} alt={`${title}, Non-Auto result comparison`} caption="Non-Auto" imageClassName="h-64 sm:h-80" basePath="/cvproj/proj4-part-b" lightbox />
                          </div>
                        </div>
                      </section>
                    ))}
                  </div>
                  <p className="mt-4 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">At a glance the mosaics look similar, but when I looked at the seams where the images connect, the automatic ones were slightly better. The only difference is seams, where the manual ones had a slightly more visible seam. The benefit is not being forced to choose points and letting the algorithm do the job for you and producing optimal results.</p>
                </article>
                <div className="project4-subsection mt-6 rounded-lg border p-4 sm:p-5">
                  <h3 className="text-lg font-medium tracking-tight">Reflection</h3>
                  <p className="mt-3 max-w-4xl text-sm font-light leading-[1.7] text-slate-600">
                    What I learned from the project as a whole was how when I hard coded or chose the points by my own there was some roughness (not perfect) in my mosaic, but when I used techniques like Harris points, feature matching and RANSAC the final mosaic overall slightly better. It was cool to understand how the RANSAC only needs a few correct matches to agree on homography and build the results. It is also a nice perk of auto stitching that the point choosing is done optimally ( or automatically) so that burden is off the user, while giving equal if not better result. It was also nice to read the paper and then implement it as it taught me how to be more effective in reading the research paper while applying the stuff talked about in it. It is an important skill to have especially if you are presenting/verifying work in conferences. It was also nice to see how these simple techniques in the age of AI can be so effective and shaped the 2010s era of photography as we know it. It refreshes some old memories.
                  </p>
                </div>
              </section>
            </div>
            <div className="mt-8 flex justify-end">
              <a href="#project4-top" className="project4-toplink text-sm font-medium">Back to top ↑</a>
            </div>
          </article>
        </div>
      </main>
    );
  }

  if (projectId === "proj1") {
    return (
      <main className="relative min-h-screen bg-[#f8f8f8] text-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-light text-slate-600 hover:text-blue-600 transition-colors mb-10">
            <ArrowLeft size={16} /> Back to Computer Vision projects
          </Link>

          <article className="max-w-5xl">
            <header className="mb-10 pb-6 border-b border-slate-200">
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-blue-600 mb-4">Project 1</p>
              <h1 className="mt-2 text-[clamp(2.25rem,4vw,5rem)] font-light leading-[0.92] tracking-[-0.06em] text-slate-800">
                Images of the Russian Empire: Colorizing the Prokudin-Gorskii Photo Collection
              </h1>
            </header>

            <section className="py-2">
              <h2 className="text-[clamp(1.5rem,2vw,2.5rem)] font-light tracking-[-0.04em] leading-[1.05] text-slate-900">Background Context</h2>
              <p className="mt-4 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                The goal of this project was to understand the differences using image processing techniques and produce a color image with as few visual artifacts as possible. In the images provided, we had a few .jpg and .tif images. The main challenge was to come up with ways to find the right approach for smaller-sized images (JPG) and for larger images (TIF).  Sergie took pictures in R, G, and B filters to capture the exposure of the scene. Using these different exposures captured, we can recreate the colored image. My goal in this project was to align the colored glass plates with each other to minimize visual artifacts using image processing methodology, as doing it by brute force (just straight up stacking it) would result in to be hazy and not aligned.

              </p>
              <figure className="max-w-2xl mx-auto mt-6">
                <img src="/download.png" alt="Colorized image alignment result" className="w-full rounded-lg border border-slate-200" />
                <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Colorized alignment result</figcaption>
              </figure>
            </section>

            <div className="my-8 border-t border-slate-200" />

            <section>
              <h2 className="text-[clamp(1.5rem,2vw,2.5rem)] font-light tracking-[-0.04em] leading-[1.05] text-slate-900">Single Scale Alignment</h2>

              <div className="mt-6 space-y-6">
                <div>
                  <h3 className="text-[clamp(1rem,1.3vw,1.3rem)] font-light tracking-[-0.02em] leading-[1.2] text-slate-900">Explanation</h3>
                  <p className="mt-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                    When the images were smaller, such as the .jpg images, Single Scale Alignment was the most straightforward approach because of the reason that it is not that computationally expensive to check the possible shift when the image is of less quality/pixel or of low resolution. The way I did this was using the Normalized Cross-Correlation (NCC). We use NCC because we need a way to check how good the match is at a shift. The higher the NCC, the better the alignment it will give .
                  </p>
                </div>

                <div>
                  <h3 className="text-[clamp(1rem,1.3vw,1.3rem)] font-light tracking-[-0.02em] leading-[1.2] text-slate-900">Approach</h3>
                  <p className="mt-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                    My coloritup() function would, for both images, take the mean of their pixel values and then subtract it from every pixel to center the image closer ot 0. Then I normalized it using the L2 norm. Then I took the dot product between these normalized values to get the score. The way my function would work is to take an image path from the dataset I inserted in the Colab folder. Then it would break it apart and separate it based on the height (BGR). Once that was done, I cropped them by 10% because the dark edges were affecting the later NCC  score and therefore not giving the best quality of results. Now my coloritup() function would find the best NCC score by going through an up-and-down (vertical and horizontal) shift range in the -15 to 15 range. Then, for each position, I used np.roll to compute the NCC between the shifted image and the reference channel. I kept doing this and kept updating the score based on higher NCC, which would represent the best match location/alignment. After checking the shift, it would return the best offsets, which are then used to align the image in the end. BORDERS: These were important to crop out as they were not part of actual stuff in the image and also affect the NCC score giving non-optimal points. This is because they are usually darker regions and on the edges of the images.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 max-w-3xl mx-auto mt-6">
                <figure>
                  <img src="/monastery.jpg" alt="Monastery alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Monastery<br />Green (dy, dx): (-3, 2) | Red (dy, dx): (3, 2)</figcaption>
                </figure>
                <figure>
                  <img src="/tobolsk.jpg" alt="Tobolsk alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Tobolsk<br />Green (dy, dx): (3, 3) | Red (dy, dx): (6, 3)</figcaption>
                </figure>
                <figure>
                  <img src="/cathedral.jpg" alt="Cathedral alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Cathedral<br />Green (dy, dx): (5, 2) | Red (dy, dx): (12, 3)</figcaption>
                </figure>
              </div>
            </section>

            <div className="my-8 border-t border-slate-200" />

            <section>
              <h2 className="text-[clamp(1.5rem,2vw,2.5rem)] font-light tracking-[-0.04em] leading-[1.05] text-slate-900">Image Pyramids</h2>

              <div className="mt-6 space-y-6">
                <div>
                  <h3 className="text-[clamp(1rem,1.3vw,1.3rem)] font-light tracking-[-0.02em] leading-[1.2] text-slate-900">Explanation</h3>
                  <p className="mt-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                   Explanation- Now the task was a bit different compared to before, the .tif images were way bigger compared to the .jpg counterparts. This means it gets super costly and slow to check every shift in the full-resolution image; also, the +-15 window may not even be the best one, and thus it would require a larger range, which in turn would make it even slower.  I tried doing it with larger window of +-100 but it not only took extra long with similar quality result compared to +-15. This is where we introduce the image pyramid, where we can repeatedly shrink the image ( this includes both blurring and then downsampling) and do alignment at a coarser resolution.  Then we can find the alignment faster at that coarse level, because of less pixel to search. Then we can use the best point of alignment in the smallest image as a starting point for the search in the next larger image after scaling it up, rinse and repeat until the larger image is reached. This is what image pyramids refer to. It is more like recursion, solving a smaller problem and then coming back up. We keep using the new scaled estimate as your starting point as you move up. Now, rather than scanning a super large range of pixels, we only have to do it over maybe a handful of pixels to find the best fit.
                  </p>
                </div>

                <div>
                  <h3 className="text-[clamp(1rem,1.3vw,1.3rem)] font-light tracking-[-0.02em] leading-[1.2] text-slate-900">Approach</h3>
                  <p className="mt-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                    I used my coloritup() function and created another function called Pyramidmulti() which uses recursion to go from coarse to fine. To achieve this, I use sk.transform.rescale to keep on going lower until the +-15 range can be used to find the best alignment using the same NCC function as before. Since one pixel at the smaller size is equivalent to about 2 pixels at the bigger scale, it then goes back to the earlier, larger resolution and doubles the shift. I then in the end run a smaller search of -4 to 4 to get the best alignment for the finest image

                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 max-w-3xl mx-auto mt-6">
                <figure>
                  <img src="/monastery.jpg" alt="Monastery pyramid alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Monastery<br />Green (dy, dx): (-3, 2) | Red (dy, dx): (3, 2)</figcaption>
                </figure>
                <figure>
                  <img src="/tobolsk.jpg" alt="Tobolsk pyramid alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Tobolsk<br />Green (dy, dx): (3, 3) | Red (dy, dx): (6, 3)</figcaption>
                </figure>
                <figure>
                  <img src="/cathedral.jpg" alt="Cathedral pyramid alignment example" className="w-full aspect-[3/2] object-cover rounded-lg border border-slate-200" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Cathedral<br />Green (dy, dx): (5, 2) | Red (dy, dx): (12, 3)</figcaption>
                </figure>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-3xl mx-auto mt-6">
                {[
                  ["church.jpg", "Church", [25, 4], [58, -4]],
                  ["harvesters.jpg", "Harvesters", [59, 16], [123, 13]],
                  ["icon.jpg", "Icon", [41, 17], [89, 23]],
                  ["ilemselga.jpg", "Ilemselga", [40, 7], [130, 11]],
                  ["melons.jpg", "Melons", [81, 10], [178, 13]],
                  ["religous_painting.jpg", "Religious painting", [27, 3], [68, 7]],
                  ["self_portrait.jpg", "Self portrait", [78, 29], [176, 37]],
                  ["siren.jpg", "Siren", [49, -6], [95, -25]],
                  ["three_generations.jpg", "Three generations", [53, 14], [112, 11]],
                  ["wharf.jpg", "Wharf", [15, -7], [82, -16]],
                  ["new1.jpg", "Portrait of woman", [48, 38], [107, 55]],
                  ["new2.jpg", "Person", [38, 21], [76, 35]],
                  ["new3.jpg", "Rocks", [40, 33], [94, 59]],
                  ["new4.jpg", "Soldier", [39, 8], [93, -6]],
                  ["emir.jpg", "Emir", [49, 24], [95, -249]]
                ].map(([fileName, label, green, red]) => (
                  <figure key={fileName}>
                    <img src={`/${fileName}`} alt={`${label} alignment example`} className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200" />
                    <figcaption className="mt-2 text-center text-xs text-slate-500 italic">{label}<br />Green (dy, dx): ({green[0]}, {green[1]}) | Red (dy, dx): ({red[0]}, {red[1]})</figcaption>
                  </figure>
                ))}
              </div>
            </section>

            <div className="my-8 border-t border-slate-200" />

            <section>
              <h2 className="text-[clamp(1.5rem,2vw,2.5rem)] font-light tracking-[-0.04em] leading-[1.05] text-slate-900">Failures</h2>

              <div className="mt-6 space-y-6">
                <div>
                  <h3 className="text-[clamp(1rem,1.3vw,1.3rem)] font-light tracking-[-0.02em] leading-[1.2] text-slate-900">Explanation</h3>
                  <p className="mt-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                    The one that failed was the infamous Emir image. The reason for this failure was, as said in the spec, “ the images to be matched have different brightness values as they are different color channels. The NCC relies on the similarity of the pixels' intensity between channels, but in our case the difference causes a wrong score and therefore selects the wrong coordinate or the alignment. I tried increasing the border cropping and also increasing the search window, but it didn't affect it; this is when I realised why it was behaving the way it was.
                  </p>
                </div>

              </div>

              <figure className="max-w-sm mx-auto mt-6">
                <img src="/emir.jpg" alt="Emir failure case" className="w-full rounded-lg border border-slate-200" />
                <figcaption className="mt-2 text-center text-xs text-slate-500 italic">Emir<br />Green (dy, dx): (49, 24) | Red (dy, dx): (95, -249)</figcaption>
              </figure>
            </section>

            <section className="mt-10 max-w-4xl mx-auto">
              <h2 className="text-[clamp(1.5rem,2vw,2.5rem)] font-light tracking-[-0.04em] leading-[1.05] text-center text-slate-900">Alignment Offsets</h2>
              <p className="mt-3 text-center text-sm text-slate-500">All offsets are listed in (dy, dx) format.</p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-sm text-center">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-700">
                      <th className="px-3 py-3 font-semibold">Image</th>
                      <th className="px-3 py-3 font-semibold">Green (dy, dx)</th>
                      <th className="px-3 py-3 font-semibold">Red (dy, dx)</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    {[
                      ["Cathedral", [5, 2], [12, 3]],
                      ["Monastery", [-3, 2], [3, 2]],
                      ["Tobolsk", [3, 3], [6, 3]],
                      ["Siren", [49, -6], [95, -25]],
                      ["Church", [25, 4], [58, -4]],
                      ["Harvesters", [59, 16], [123, 13]],
                      ["Icon", [41, 17], [89, 23]],
                      ["Melons", [81, 10], [178, 13]],
                      ["Religious painting", [27, 3], [68, 7]],
                      ["Self portrait", [78, 29], [176, 37]],
                      ["Three generations", [53, 14], [112, 11]],
                      ["Wharf", [15, -7], [82, -16]],
                      ["Ilemselga", [40, 7], [130, 11]],
                      ["Emir", [49, 24], [95, -249]],
                      ["Portrait of woman", [48, 38], [107, 55]],
                      ["Person", [38, 21], [76, 35]],
                      ["Rocks", [40, 33], [94, 59]],
                      ["Soldier", [39, 8], [93, -6]]
                    ].map(([label, green, red]) => (
                      <tr key={label} className="border-b border-slate-200">
                        <td className="px-3 py-3 font-medium text-slate-800">{label}</td>
                        <td className="px-3 py-3">({green[0]}, {green[1]})</td>
                        <td className="px-3 py-3">({red[0]}, {red[1]})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </article>
        </div>
      </main>
    );
  }

  if (projectId === "proj2") {
    return (
      <main className="relative min-h-screen bg-[#f8f8f8] text-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-light text-slate-600 hover:text-blue-600 transition-colors mb-10">
            <ArrowLeft size={16} /> Back to Computer Vision projects
          </Link>

          <article className="max-w-5xl">
            <header className="mb-10 pb-6 border-b border-slate-200">
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-blue-600 mb-4">Project 2</p>
              <h1 className="mt-2 text-[clamp(2.25rem,4vw,4.5rem)] font-light leading-[1.0] tracking-[-0.05em] text-slate-800">
                Fun with Filters and Frequencies
              </h1>
              <p className="mt-4 text-slate-600 font-light text-lg">
                Exploring 2D convolutions, edge detection, unsharp masking, hybrid images, and multiresolution blending using Gaussian & Laplacian stacks.
              </p>
            </header>

            {/* PART 1 */}
            <section className="py-4">
              <h2 className="text-[clamp(1.75rem,2.5vw,3rem)] font-light tracking-[-0.04em] leading-[1.1] text-slate-900 mb-8 pb-3 border-b border-slate-200">
                Part 1: Filters and Edges
              </h2>

              {/* Part 1.1 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 1.1: Convolutions from Scratch!
                </h3>
                <ul className="ml-6 list-disc space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>In this task, I created the 2 convolution functions. One uses 4 for loops, and the other uses 2 for loops. Its goal is to multiply the kernel window by the flipped kernel and then sum it up. The implementation is shown in the code below!</li>
                  <li>I then tested the image with the 9*9 box filter, and looking at them visually, they both match!</li>
                  <li>In terms of padding, I implemented the full mode size. This means there were a few dark edges because the kernel went out of bounds. SciPy's <span className="font-mono text-slate-800">convolve2d</span> also defaults to full mode with zero padding, which is used for our comparison here.</li>
                  <li>In basic runtime, as expected, the 4-for-loop version was way inefficient, it was super slow. The 2-for-loop was comparatively faster because of the NumPy optimizations that vectorize the multiplication. The SciPy one was the fastest, as under the hood it is optimized for this specific task. The 2-for-loop implementation took 5.16 s, the 4-for-loop implementation took 50.61 s, and SciPy took 0.16 s.</li>
                </ul>

                <div className="mt-6 bg-slate-900 text-slate-100 rounded-xl p-5 overflow-x-auto shadow-sm border border-slate-800">
                  <pre className="text-xs sm:text-sm font-mono leading-relaxed">
                    <code>{`def convol4(image, kernel):
  kernH, kernW = kernel.shape

  output = np.zeros((image.shape[0] + kernH - 1, image.shape[1] + kernW - 1))
  flip = np.flip(kernel)

  padding = np.pad(image, ((kernH - 1, kernH - 1), (kernW - 1, kernW - 1)), 'constant', constant_values=0)
  for i in range(image.shape[0] + kernH - 1):
    for j in range(image.shape[1] + kernW - 1):
      for k in range(kernH):
        for l in range(kernW):
          output[i, j] += (padding[i + k, j + l] * flip[k, l])
  return output

def convol2(image, kernel):
  kernH, kernW = kernel.shape

  flip = np.flip(kernel)

  output = np.zeros((image.shape[0] + kernH - 1, image.shape[1] + kernW - 1))
  padding = np.pad(image, ((kernH - 1, kernH - 1), (kernW - 1, kernW - 1)), 'constant', constant_values=0)

  for i in range(image.shape[0] + kernH - 1):
    for j in range(image.shape[1] + kernW - 1):
      output[i, j] = np.sum(np.multiply(padding[i:i + kernH, j:j + kernW], flip))

  return output

bFilter = np.ones((9, 9)) / 81

image = skio.imread("devansh.png", as_gray=True)

convuled4 = convol4(image, bFilter)
convuled2 = convol2(image, bFilter)

bultinstuff = convolve2d(image, bFilter, mode='full')`}</code>
                  </pre>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/convul2dResult.png" alt="Custom 2D Convolution Result" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Custom 2D Convolution Result</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/inBuiltFunc.png" alt="scipy.signal.convolve2d Result" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">scipy.signal.convolve2d (Built-in) Result</figcaption>
                  </figure>
                </div>
              </div>

              {/* Part 1.2 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 1.2: Finite Difference Operator
                </h3>
                <ul className="ml-6 list-disc space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>In this task, I convolved the Cameraman image given to us with Dx and Dy, which show vertical and horizontal edges, respectively. I also computed the gradient magnitude using the formula √(dx² + dy²).</li>
                  <li>Why is this the case? The reason is because Dx and Dy are just the difference between adjacent pixels, this mean whenever the brightness changes they show that. This explains why it detects the edges of our cameraman image but also the noise that comes with it.</li>
                  <li>This combines both of them into one image. I then binarized it, setting the threshold to 0.26. I did this because a lower threshold picks up noise such as grass and a lot of background, but if you set it too high, then the actual edges are broken. In my threshold, I tried to make sure I am balancing it somewhere in between for the best result, as this removes the grass noise and background noise a lot and doesn't lose too much of the edges of the Cameraman’s leg and tripod. </li>
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/dxCameraman.png" alt="Partial Derivative in X (dx)" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Partial Derivative in X (dx)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/dycameraman.png" alt="Partial Derivative in Y (dy)" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Partial Derivative in Y (dy)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/cameramanTheshold.png" alt="Binarized Edge Image with Threshold" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Binarized Edge Image (Threshold = 0.26)</figcaption>
                  </figure>
                </div>
              </div>

              {/* Part 1.3 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 1.3: Derivative of Gaussian (DoG) Filter
                </h3>
                <ul className="ml-6 list-disc space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>In this task, we were supposed to investigate the Derivative of Gaussian effect on the cameraman image. From what I noticed, compared to finite difference, smoothing reduced the high-frequency noise we saw from grass and background objects. This also makes the edges much cleaner than before without breaking.</li>
                  <li>I also saw that I was able to achieve much better results from a lower threshold of 0.11 compared to 0.26 from the previous part.</li>

                </ul>

                {/* Gaussian Blurred + Finite Difference */}
                <h4 className="text-base font-medium text-slate-800 mt-8 mb-3">1. Gaussian Smoothing followed by Finite Difference</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/blured.png" alt="Blurred Cameraman" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Blurred Image (σ = 2)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/newDx.png" alt="Blurred dx" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Derivative in X (newDx)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/newDy.png" alt="Blurred dy" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Derivative in Y (newDy)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/graMag.png" alt="Gradient Magnitude" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Gradient Magnitude</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/graMagWithThreshold.png" alt="Binarized Edge Image" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-700 font-semibold">Binarized Edges (Threshold = 0.11)</figcaption>
                  </figure>
                </div>

                <p className="mt-8 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  For the DoG filters, I convolved the Gaussian with Dx and Dy and then applied them to the cameraman image in a single convolution. It gave me an identical looking result to blurring and then taking a derivative, as convolution has the associative property. The blurring helps as it reduces noise by removing the change at pixel level, so now the derivative only catches the actual edges. The edges are also thicker in comparison to the finite difference.
                </p>

                {/* DoG Filters and Single Convolution */}
                <h4 className="text-base font-medium text-slate-800 mt-8 mb-3">2. Derivative of Gaussian (DoG) Filters & Single Convolution</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/derivativedx.png" alt="DoG Filter X" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">DoG Filter X (myDogx)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/derivativedy.png" alt="DoG Filter Y" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">DoG Filter Y (myDogy)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/DOGdx.png" alt="DoG dx Result" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Image * DoG X (bigDog)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/DogDy.png" alt="DoG dy Result" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Image * DoG Y (bigDogy)</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/graMag2.png" alt="DoG Gradient Magnitude" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-500 italic">Gradient Magnitude</figcaption>
                  </figure>
                  <figure className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                    <img src="/graMag2WithThreshold.png" alt="DoG Binarized Edges" className="w-full aspect-square object-contain rounded" />
                    <figcaption className="mt-2 text-xs text-slate-700 font-semibold">Binarized Edges (Threshold = 0.11)</figcaption>
                  </figure>
                </div>
              </div>
            </section>

            <div className="my-10 border-t border-slate-200" />

            {/* PART 2 */}
            <section className="py-4">
              <h2 className="text-[clamp(1.75rem,2.5vw,3rem)] font-light tracking-[-0.04em] leading-[1.1] text-slate-900 mb-8 pb-3 border-b border-slate-200">
                Part 2: Fun with Frequencies!
              </h2>

              {/* Part 2.1 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 2.1: Image &quot;Sharpening&quot;
                </h3>
                <ul className="ml-6 list-disc space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>In this task, we are using the ideas of frequency to blur and then sharpen the image. To do this, I subtracted the blurred version from the original picture, and isolated the high-frequency components. Afterwards, I scaled these details using an alpha parameter and added them back to enhance image sharpness. The formula for <span className="font-mono text-slate-800">f<sub>s</sub></span> is <span className="font-mono text-slate-800">f + α(f − f ∗ G) = f ∗ ((1 + α)δ − αG)</span>. Key thing here is that the second form gives result in single convolution, it is just combining everything in one kernel. For the Taj Mahal, I tried alpha values of 1, 1.35, 2, and 5. What I noticed was that the low values give a subtle crispness in the arch and the dome of the Taj Mahal, whereas when alpha was 5, it was over-sharpened and much more contrasted, with more noise. This happens because high alpha is adding back the high frequency, hence making the edges more pronounced and increasing noise.</li>
                  <li>The other images I used were of some pumpkins and some flowers with the same values of 1.35 for my alpha, 2 for sigma, and 9 * 9 kernel, as they gave me a satisfying result. One key thing to notice is that sharpening doesn't add back the details lost after blurring, but rather enhances the ones that are there.</li>
                </ul>

                {/* Taj Mahal Sharpening with varying alpha */}
                <h4 className="text-base font-medium text-slate-800 mt-8 mb-4">Taj Mahal: Original, Blurred, and Sharpened with Varying α</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-4">
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajOrignal.png" alt="Original Taj Mahal" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">Original Image</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/TajBlured.png" alt="Blurred Taj Mahal" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 font-medium text-xs border border-amber-200/60">Blurred</span>
                      <span className="font-mono text-xs text-slate-500">σ = 2 | k = 9×9</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajresharp1.png" alt="Taj Mahal Sharpened alpha 1" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs border border-blue-200/60">Sharpened</span>
                      <span className="font-mono text-xs font-semibold text-slate-700">α = 1.0</span>
                      <span className="font-mono text-xs text-slate-400">σ = 2</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajHighFrequency.png" alt="High-frequency details in the Taj Mahal image" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 font-medium text-xs border border-violet-200/60">High Frequency</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-blue-300 ring-2 ring-blue-500/10 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajResharp1point35.png" alt="Taj Mahal Sharpened alpha 1.35" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium text-xs">Default / Optimal</span>
                      <span className="font-mono text-xs font-bold text-blue-900">α = 1.35</span>
                      <span className="font-mono text-xs text-slate-500">σ = 2</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajresharp2.png" alt="Taj Mahal Sharpened alpha 2" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs border border-blue-200/60">Enhanced</span>
                      <span className="font-mono text-xs font-semibold text-slate-700">α = 2.0</span>
                      <span className="font-mono text-xs text-slate-400">σ = 2</span>
                    </div>
                  </figure>

                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/tajresharp5.png" alt="Taj Mahal Sharpened alpha 5" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 font-medium text-xs border border-purple-200/60">High Sharpening</span>
                      <span className="font-mono text-xs font-semibold text-slate-700">α = 5.0</span>
                      <span className="font-mono text-xs text-slate-400">σ = 2</span>
                    </div>
                  </figure>
                </div>

                {/* Additional Test Images: Flower and Pumpkin */}
                <h4 className="text-base font-medium text-slate-800 mt-12 mb-4">Additional Test Images (Flower & Pumpkin)</h4>
                
                {/* Flower */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 mt-4">
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/flowerorg.png" alt="Original Flower" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">Original Flower</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/flowerBlurred.png" alt="Blurred Flower" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 font-medium text-xs border border-amber-200/60">Blurred</span>
                      <span className="font-mono text-xs text-slate-500">σ = 2 | k = 9×9</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-blue-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/flowerResharp.png" alt="Resharpened Flower" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs border border-blue-200/60">Resharpened</span>
                      <span className="font-mono text-xs font-semibold text-slate-800">α = 1.35 | σ = 2</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/flowerHighFrequency.png" alt="High-frequency details in the flower image" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 font-medium text-xs border border-violet-200/60">High Frequency</span>
                    </div>
                  </figure>
                </div>

                {/* Pumpkin */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 mt-5">
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/pumpkingOrg.png" alt="Original Pumpkin" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">Original Pumpkin</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/pumpBlurred.png" alt="Blurred Pumpkin" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 font-medium text-xs border border-amber-200/60">Blurred</span>
                      <span className="font-mono text-xs text-slate-500">σ = 2 | k = 9×9</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-blue-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/pumpresharp.png" alt="Resharpened Pumpkin" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs border border-blue-200/60">Resharpened</span>
                      <span className="font-mono text-xs font-semibold text-slate-800">α = 1.35 | σ = 2</span>
                    </div>
                  </figure>
                  <figure className="bg-white p-3.5 rounded-xl border border-slate-200 text-center shadow-sm flex flex-col justify-between">
                    <img src="/pumpkinHighFrequency.png" alt="High-frequency details in the pumpkin image" className="w-full aspect-[4/3] object-cover rounded-lg" />
                    <div className="mt-3">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 font-medium text-xs border border-violet-200/60">High Frequency</span>
                    </div>
                  </figure>
                </div>
              </div>

              {/* Part 2.2 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 2.2: Hybrid Images
                </h3>
                <ul className="ml-6 list-disc space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>For the hybrid images, the goal is to create one image where, when we look closely, we see different objects, but when seen from far away, it becomes something else. To achieve this, we extract the low frequency of one image and the high frequency of the other one. The high-frequency image is visible up close, and the low-frequency one can be seen from far away, giving this illusion.</li>
                  <li>To do this, the first step was aligning the two images based on their eye; this was done using the starter code that was provided to us for aligning them. These images were then converted to grayscale, and once that was done, a low-pass Gaussian blur filter of one image and a high-pass (the other image - its Gaussian blur) filter were calculated. And then the hybrid image was created by taking the clipped sum.</li>
                  <li>I chose sigma values of 8 and 5 because they gave the best results for my hybrid images of Derek and Nutmeg. Derek's image gets a larger sigma, which gives it more blur, this means his smooth shapes are left, whereas Nutmeg has a smaller sigma, so its blur is subtracted, and the fine details are left. This allows it to give the hybrid image illusion we see in the image, with Nutmeg being more visible when closer.</li>
                  <li>For my other two images, I used an image of Cristiano Ronaldo (he is low pass) and Messi (high pass), and for the other one I used an emoji and an elephant. I used 9 and 6 after some trial and error as sigma values for both of them. Cristiano appears when looked at from far away, whereas Messi appears when looked at from close. For the other, the emoji gets low pass so it appears from far away, and the elephant gets a high pass, so it appears when closer.</li>
                </ul>

                {/* Hybrid 1: Derek + Nutmeg */}
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">Hybrid 1 (Full Pipeline): Derek + Nutmeg</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Original input images, filtered low/high frequency bands, and the final hybrid composition with their corresponding Fourier transforms.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_1.png" alt="Derek Original" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">1. Derek (Low Freq)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_2.png" alt="Derek FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Derek FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_3.png" alt="Nutmeg Original" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">2. Nutmeg (High Freq)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_4.png" alt="Nutmeg FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Nutmeg FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_5.png" alt="High-pass Filtered Nutmeg" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">3. Filtered High-pass</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_6.png" alt="High-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">High-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_7.png" alt="Low-pass Filtered Derek" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">4. Filtered Low-pass</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_8.png" alt="Low-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Low-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_11.png" alt="Hybrid Breakdown" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">5. Hybrid Breakdown</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_10.png" alt="Final Hybrid FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Hybrid FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/derek_9.png" alt="Final Hybrid Image" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-700 font-semibold">6. Final Hybrid</figcaption>
                    </figure>
                  </div>
                </div>

                {/* Hybrid 2: Ronaldo */}
                <div className="mt-10 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">Hybrid 2: Custom Hybrid (Ronaldo)</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Spatial images and corresponding Fourier transforms across the filtering and hybrid process.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_1.png" alt="Image 1" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Source 1 (Low-pass)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_2.png" alt="Image 1 FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Source 1 FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_3.png" alt="Image 2" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Source 2 (High-pass)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_4.png" alt="Image 2 FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Source 2 FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_5.png" alt="High-pass Filtered Messi" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">High-pass Filtered</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_6.png" alt="High-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">High-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_7.png" alt="Low-pass Filtered Ronaldo" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Low-pass Filtered</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_8.png" alt="Low-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Low-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_9.png" alt="Final Hybrid" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-700 font-semibold">Final Hybrid Result</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/ronaldo_10.png" alt="Hybrid FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Final Hybrid FFT</figcaption>
                    </figure>
                  </div>
                </div>

                {/* Hybrid 3: Elephant */}
                <div className="mt-10 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">Hybrid 3: Custom Hybrid (Elephant)</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Spatial images and corresponding Fourier transforms across the filtering and hybrid process.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_1.png" alt="Image 1" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Source 1 (Low-pass)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_2.png" alt="Image 1 FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Source 1 FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_3.png" alt="Image 2" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Source 2 (High-pass)</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_4.png" alt="Image 2 FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Source 2 FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_5.png" alt="High-pass Filtered Elephant" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">High-pass Filtered</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_6.png" alt="High-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">High-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_7.png" alt="Low-pass Filtered Emoji" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-600 font-medium">Low-pass Filtered</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_8.png" alt="Low-pass FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Low-pass FFT</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_9.png" alt="Final Hybrid" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-700 font-semibold">Final Hybrid Result</figcaption>
                    </figure>
                    <figure className="bg-white p-2 rounded-lg border border-slate-200 text-center shadow-sm">
                      <img src="/elephant_10.png" alt="Hybrid FFT" className="w-full aspect-square object-contain rounded" />
                      <figcaption className="mt-1 text-[11px] text-slate-500 italic">Final Hybrid FFT</figcaption>
                    </figure>
                  </div>
                </div>
              </div>

              {/* Part 2.3 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 2.3: Gaussian and Laplacian Stacks
                </h3>
                <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  In this task, I built the Gaussian and Laplacian stack for the orange and apple, which would be used for the multiresolution blend later on. I built a 5-level Gaussian stack by blurring the image with sigma values of 1, 2, 4, 8, 16 and a kernel size of 33 without downsampling. Once that was done, the Laplacian stack is just the difference between consecutive Gaussian levels: Li = Gi - G(i+1). One thing to notice is that it is super blurred on the last level because its the most blurred gaussian. Also to show the results, I had to normalize the Laplacian from levels 0 to 3. This is because the values can be negative, which comes out as black.
                </p>

                <div className="space-y-8 mt-8">
                  {/* Apple Gaussian */}
                  <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-slate-800">Orange Gaussian Stack</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">k = 33</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                      <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                      <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                      <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                      <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                      <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                    </div>
                    <img src="/gausApple.png" alt="Orange Gaussian Stack" className="w-full object-contain rounded" />
                  </figure>

                  {/* Orange Gaussian */}
                  <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-slate-800">Apple Gaussian Stack</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">k = 33</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                      <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                      <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                      <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                      <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                      <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                    </div>
                    <img src="/gausOrange.png" alt="Apple Gaussian Stack" className="w-full object-contain rounded" />
                  </figure>

                  {/* Apple Laplacian */}
                  <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-slate-800">Apple Laplacian Stack</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">k = 33</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                      <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                      <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                      <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                      <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                      <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                    </div>
                    <img src="/lapApple.png" alt="Apple Laplacian Stack" className="w-full object-contain rounded" />
                  </figure>

                  {/* Orange Laplacian */}
                  <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-slate-800">Orange Laplacian Stack</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">k = 33</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                      <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                      <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                      <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                      <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                      <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                    </div>
                    <img src="/lapOrange.png" alt="Orange Laplacian Stack" className="w-full object-contain rounded" />
                  </figure>
                </div>
              </div>

              {/* Part 2.4 */}
              <div className="mb-12">
                <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">
                  Part 2.4: Multiresolution Blending
                </h3>
                <p className="mt-4 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  For this task, our goal was to make the Oraple image. To create that smooth edge finish, I made the Gaussian stack of the mask, and as noticed on the last level, it gets blurry in the middle, which would be used to blend the 2 images. The next thing I did was to get the Laplacian stack for each image. Then, after this, each level was blended, and I summed all of them in the end.
                </p>
                <p className="mt-4 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  The other irregular masks that I created are:
                </p>
                <ol className="mt-2 ml-6 list-decimal space-y-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                  <li>
                    LegoDev: For the LEGO and my face blend. I created a custom mask of a square to capture my eyes, lips, and nose and then used the same blending technique from before to get the end result.
                  </li>
                  <li>
                    GiantBirdMonster: For the giant bird on the beach ( dinosaurs re-incarnated), I took my bird image, mapped it, then cut out the outline of the bird and stitched them together to create the mask. It was then used to blend the bird onto the beach, making it look as if the giant dinosaur that once ruled the world came back!! (Scary)
                  </li>
                </ol>

                {/* 1. Oraple */}
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">1. The Oraple</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Recreation of the classic Oraple blend using 5-level Gaussian and Laplacian stacks with <span className="font-mono text-slate-800 font-medium">σ ∈ [1, 2, 4, 8, 16]</span> and <span className="font-mono text-slate-800 font-medium">k = 33</span>.
                  </p>

                  <figure className="bg-white p-5 rounded-2xl border border-slate-200 text-center shadow-sm max-w-md mx-auto mb-8">
                    <img src="/oraple.png" alt="Final Oraple Result" className="w-full aspect-square object-cover rounded-xl" />
                    <figcaption className="mt-3 text-sm font-semibold text-slate-800">
                      Final Oraple Blended Result
                    </figcaption>
                    <p className="text-xs text-slate-500 mt-1">Multi-resolution blend across 5 levels (σ = 1, 2, 4, 8, 16, k = 33)</p>
                  </figure>

                  <div className="space-y-6">
                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Vertical Seam Mask Gaussian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">5 Levels</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/MaskORaple.png" alt="Mask Gaussian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Apple Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Blended Component</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/oraple_stack1.png" alt="Apple Stack Levels" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Orange Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Blended Component</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/oraple_stack2.png" alt="Orange Stack Levels" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Combined Oraple Blended Laplacian Stack</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/oraple_blended_stack.png" alt="Combined Blended Laplacian Stack" className="w-full object-contain rounded" />
                    </figure>
                  </div>
                </div>

                {/* 2. Lego Head Blend (Irregular Mask) */}
                <div className="mt-12 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">2. Custom Blend 1: Lego Face (Irregular Mask)</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Custom multiresolution blend with an irregular mask separating foreground facial features and Lego geometry across 5 levels (<span className="font-mono text-slate-800 font-medium">σ ∈ [1, 2, 4, 8, 16], k = 33</span>).
                  </p>

                  <figure className="bg-white p-5 rounded-2xl border border-slate-200 text-center shadow-sm max-w-md mx-auto mb-8">
                    <img src="/lego_final.png" alt="Final Lego Blended Result" className="w-full aspect-square object-cover rounded-xl" />
                    <figcaption className="mt-3 text-sm font-semibold text-slate-800">
                      Final Lego Blend Output
                    </figcaption>
                    <p className="text-xs text-slate-500 mt-1">Multi-resolution blend with irregular mask (σ = 1, 2, 4, 8, 16, k = 33)</p>
                  </figure>

                  <div className="space-y-6">
                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Irregular Mask Gaussian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">5 Levels</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/MaskLegoMe.png" alt="Irregular Lego Mask Gaussian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Source 1 Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Lego Geometry</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/lego_stack1.png" alt="Lego Image Laplacian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Source 2 Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Portrait Features</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/lego_stack2.png" alt="Face Image Laplacian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Combined Lego Blended Laplacian Stack</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/lego_blended_stack.png" alt="Combined Lego Blended Stack" className="w-full object-contain rounded" />
                    </figure>
                  </div>
                </div>

                {/* 3. Giant Bird on Beach */}
                <div className="mt-12 pt-6 border-t border-slate-200">
                  <h4 className="text-xl font-light text-slate-900 mb-3">3. Custom Blend 2: Giant Bird on Beach</h4>
                  <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600 mb-6">
                    Custom multiresolution blend seamlessly integrating a giant bird onto a beach background across 5 frequency bands (<span className="font-mono text-slate-800 font-medium">σ ∈ [1, 2, 4, 8, 16], k = 33</span>).
                  </p>

                  <figure className="bg-white p-5 rounded-2xl border border-slate-200 text-center shadow-sm max-w-md mx-auto mb-8">
                    <img src="/bird_final.png" alt="Final Giant Bird on Beach Result" className="w-full aspect-square object-cover rounded-xl" />
                    <figcaption className="mt-3 text-sm font-semibold text-slate-800">
                      Final Bird on Beach Blend Output
                    </figcaption>
                    <p className="text-xs text-slate-500 mt-1">Multi-resolution blend (σ = 1, 2, 4, 8, 16, k = 33)</p>
                  </figure>

                  <div className="space-y-6">
                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Bird Mask Gaussian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">5 Levels</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/bird_mask_stack.png" alt="Bird Mask Gaussian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Source 1 Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Bird Subject</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/bird_stack1.png" alt="Bird Image Laplacian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Source 2 Laplacian Stack</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs text-slate-600">Beach Background</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/bird_stack2.png" alt="Beach Image Laplacian Stack" className="w-full object-contain rounded" />
                    </figure>

                    <figure className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-sm font-semibold text-slate-800">Combined Bird Blended Laplacian Stack</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono text-slate-600 bg-slate-50/80 rounded-t-lg py-2 border-b border-slate-100 mb-2">
                        <div>Level 0 <span className="text-slate-400">(σ=1)</span></div>
                        <div>Level 1 <span className="text-slate-400">(σ=2)</span></div>
                        <div>Level 2 <span className="text-slate-400">(σ=4)</span></div>
                        <div>Level 3 <span className="text-slate-400">(σ=8)</span></div>
                        <div>Level 4 <span className="text-slate-400">(σ=16)</span></div>
                      </div>
                      <img src="/bird_blended_stack.png" alt="Combined Bird Blended Stack" className="w-full object-contain rounded" />
                    </figure>
                  </div>
                </div>
              </div>
            </section>

            <div className="my-10 border-t border-slate-200" />

            {/* WHAT I LEARNED */}
            <section className="py-4">
              <h2 className="text-[clamp(1.75rem,2.5vw,3rem)] font-light tracking-[-0.04em] leading-[1.1] text-slate-900 mb-6">
                What I learned from this project!
              </h2>
              <p className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">
                I learned that image processing is not just a black box or something you have to use ML to achieve. There are a lot of novel techniques based on exploiting frequency and other methods to achieve an effect that I used to see on the Internet or in mobile apps. For example, we use Gaussian-based ideas for blending the seams of two images, or sharpening and creating cool hybrid images.  It was also interesting to see how we can pick different kernel sizes, sigma values, alpha values, or different ways to write convolutions. It truly explains how we have to fine-tune these numbers to get the desired results, especially for the hybrid images. Another cool thing I learned was from reading the paper and the pyramid method of doing the multiresolution blending, it is always nice to learn about other potential solutions to a problem even if I didn't use them. I believe sometimes we forget how we can make a lot from these image ideas without bringing out the heavy guns. Frequency has been a really important topic in research, and this just goes to show the other fascinating things it can do that we don't necessarily learn in more math-focused classes.
              </p>
            </section>
          </article>
        </div>
      </main>
    );
  }

  if (projectId === "proj3") {
    const partASections = [
      { title: "1.1 Constructing Noisy Training Inputs", images: ["1_1.png", "p.png"] },
      { title: "1.2 Classical Denoising", images: ["1_2a.png", "1_2b.png", "1_2c.png"] },
      { title: "1.3 One-Step Denoising", images: ["1_3.png", "1_3b.png", "1_3c.png"] },
      { title: "1.4 Visualizing Velocity", images: ["1_4Original.png", "1_4a.png", "1_4b.png", "1_4c.png"] },
      { title: "1.5 Iterative Denoising with Euler Sampling", images: ["1_5a.png", "1_5b.png"] },
      { title: "1.6 Generating Images from Noise", images: ["1_6.png"] },
      { title: "2.1 Classifier-Free Guidance (CFG)", images: ["2_1.png"] },
      { title: "3.1 Image-to-Image Editing", images: ["3_1a.png", "3_1b.png", "3_1c.png", "3_1d_web.png", "3_1dHandDrawn1.png", "3_1f.png"] },
      { title: "3.2 Text-Guided Image Editing", images: ["3_2.png", "3_2a.png", "3_2b.png"] },
      { title: "3.3 Visual Anagrams", images: ["3_3a.png", "3_3b.png"] },
      { title: "3.4 Hybrid Images", images: [] },
      { title: "Reflection", images: [] }
    ];
    const partAImageLabels = {
      "1_1.png": "Figure 1.1: Original image and noisy versions at t = 0.25, 0.50, 0.75 (higher t keeps more of the image)",
      "1_2a.png": "Figure 1.2(a): Noisy input at t = 0.25 vs Gaussian blur (sigma = 8)",
      "1_2b.png": "Figure 1.2(b): Noisy input at t = 0.50 vs Gaussian blur (sigma = 4)",
      "1_2c.png": "Figure 1.2(c): Noisy input at t = 0.75 vs Gaussian blur (sigma = 2)",
      "1_3.png": "Figure 1.3(a): Original, noisy input, and one-step estimate at t = 0.25",
      "1_3b.png": "Figure 1.3(b): Original, noisy input, and one-step estimate at t = 0.50",
      "1_3c.png": "Figure 1.3(c): Original, noisy input, and one-step estimate at t = 0.75",
      "1_4Original.png": "Figure 1.4: Original image",
      "1_4a.png": "Figure 1.4(a): Noisy image, predicted update, ground-truth update, and RMS error heatmap at t = 0.25",
      "1_4b.png": "Figure 1.4(b): Same four panels at t = 0.50",
      "1_4c.png": "Figure 1.4(c): Same four panels at t = 0.75",
      "1_5a.png": "Figure 1.5(a): Euler denoising trajectory starting at t = 0.50 (shown every 5 steps: t = 0.50, 0.60, 0.70, 0.80, 0.90, 1.00)",
      "1_5b.png": "Figure 1.5(b): Comparison on the same t = 0.50 input: original, Gaussian blur, one-step, and Euler",
      "1_6.png": "Figure 1.6: Five samples from pure noise with the prompt \"a high quality photo\" (seeds 180 to 184)",
      "2_1.png": "Figure 2.1: Five CFG samples (w = 7) with the same seeds and prompt as 1.6",
      "3_1a.png": "Figure 3.1(a): Campanile edited with \"a high quality photo\"",
      "3_1b.png": "Figure 3.1(b): My image 1 (parrot) edited with \"a high quality photo\"",
      "3_1c.png": "Figure 3.1(c): My image 2 edited with \"a high quality photo\"",
      "3_1d_web.png": "Figure 3.1(d): Web image (whistling emoji) edited with \"a high quality photo\"",
      "3_1dHandDrawn1.png": "Figure 3.1(e): Hand-drawn image 1 (sprouting plant)",
      "3_1f.png": "Figure 3.1(f): Hand-drawn image 2 (blue bowling ball)",
      "3_2.png": "Figure 3.2(a): Campanile edited with \"a photograph of a rocket on a launch pad\"",
      "3_2a.png": "Figure 3.2(b): Parrot edited with \"a painting of toucan on branch\"",
      "3_2b.png": "Figure 3.2(c): Lighthouse image edited with \"a photograph of a lighthouse in a desert\"",
      "3_3a.png": "Figure 3.3(a): Visual anagram: upright \"an oil painting of a vintage red pickup truck\"; rotated 180° \"an oil painting of a red wooden barn\"",
      "3_3b.png": "Figure 3.3(b): Visual anagram: upright \"an oil painting of a stag with antlers\"; rotated 180° \"an oil painting of an oak tree in winter\""
    };
    const partAIntro = <p>For Part A of the project, I used the pretrained flow model provided to us. The goal is to learn how velocity can transform noise into an image on a natural manifold. We go from <i>t</i> = 0, which is pure noise, to <i>t</i> = 1, which is a clean image. In Part A, we use the pretrained model, so no training was needed. I wrote the code for the Euler step, interpolation, and CFG, which I then used to denoise and generate the images presented.</p>;
    const partAWriteups = {
      "1.1 Constructing Noisy Training Inputs": <p>For this part, we interpolate a clean image and noise using the formula <i>x</i><sub>t</sub> = (1 − <i>t</i>)<i>e</i> + <i>t x</i><sub>1</sub>. I observed that at <i>t</i> = 0.25, the noise is dominant in the image, making it hard to figure out what the image is. At 0.75, it gets a little grainy with noise and has a little less contrast. This makes sense according to the formula: the noise power would decrease as we increase <i>t</i>. The color looked washed out because there is “less of the real image” left after processing, so it looks bland.</p>,
      "1.2 Classical Denoising": <p>One thing to note from the result is that at <i>t</i> = 0.25 with σ = 8, we get almost nothing, and the image of the parrot is almost unrecognizable. It is better at <i>t</i> = 0.75 with σ = 2. At <i>t</i> = 0.50 and σ = 4, it is a transition, and the features and overall structure look soft. The more noise there is, the worse the blur makes the image look. You can’t see any proper details of the parrot when there is more noise; only when there is less noise does the blur still show any solid structure of the parrot.</p>,
      "1.3 One-Step Denoising": <p>One thing I saw was that at <i>t</i> = 0.75, the one-step result is clean and really close to the original. Looking at <i>t</i> = 0.25 and 0.50, though, the images look like they came from Pokémon and are super smooth and blurred. The fine details are gone. The reason they look smooth is that one prediction is trying to jump to a clean image, which makes it uncanny. At <i>t</i> = 0.25, it is the average of every possibility for the image, so the details are not picked. At a later stage, like 0.75, we don’t have this problem, and there is a velocity toward the actual cleaner image.</p>,
      "1.4 Visualizing Velocity": <p>The error is the RMS difference across the red, green, and blue channels at each pixel. The outlines in the RGB RMS were clearly visible at <i>t</i> = 0.25, faded a little at <i>t</i> = 0.50, and were much less visible at <i>t</i> = 0.75. What remained was primarily the railing, a few features, and the feet. This is what I expected because less noise would mean a better prediction by the model.</p>,
      "1.5 Iterative Denoising with Euler Sampling": <p>What I saw here was that at <i>t</i> = 0.50, the image was very noisy, but it slowly got better, and at <i>t</i> = 1.0, it was clean. The fine details started coming through around <i>t</i> = 0.9. Compared with the blur and one-step results, the Euler result is the sharpest and has better texture, I feel.</p>,
      "1.6 Generating Images from Noise": <p>The generic prompt primarily favors white race portraits of humans, showing only their upper bodies. Most of them look uncanny, and some even have distorted faces. Most are also facing away from the screen, and most wear plain T-shirts (such as white and black).</p>,
      "2.1 Classifier-Free Guidance (CFG)": <p>From this section, I noticed that the CFG images are better and cleaner. They look mostly natural, with small defects. The images are also facing us rather than away from us. The quality is better, but most of them look similar (like the morphism lecture we talked about).</p>,
      "3.1 Image-to-Image Editing": <div className="space-y-3">
        <p><strong>Image-to-image editing</strong></p>
        <p><strong>Campanile:</strong> At <i>t</i> = 0.02, only a pale white shape is left. From 0.04 to 0.10, there is a tower, but in a totally different landscape. From <i>t</i> = 0.14 on, it is close to the original, and by 0.25 to 0.50, the clock and arches are back in the result.</p>
        <p><strong>My image 1 (parrot):</strong> At <i>t</i> = 0.02, the parrot is gone completely, and it has turned into a smiling man (this was kind of funny, lol). From 0.04 to 0.10, there is a weird mix of distorted shapes. The parrot comes back around <i>t</i> = 0.14 and is almost identical to the original by 0.25 to 0.50. Also, at <i>t</i> = 0.25, it looks like a Pokémon (just wanted to mention this).</p>
        <p><strong>My image 2 (lighthouse/tower scene):</strong> At <i>t</i> = 0.02, it turned into a person holding something cubical, and from 0.04 to 0.06, it became a mountain landscape. Around <i>t</i> = 0.10, a tower shows up, like the one in Seattle, in the mountains, and from 0.14 on, it gets close to my original photo.</p>
        <p><strong>Web:</strong> For the web image, I picked an image of an emoji that looks as if it is whistling. In the result at <i>t</i> = 0.06, the eyes were distorted into some letters. Later, it seems the lines on the emoji were gone, and it was a smoother, lighter variation of blue compared with the starting point.</p>
        <p><strong>Hand-drawn image 1:</strong> I made an image of a sprouting plant. It was quite interesting to see that at iteration <i>t</i> = 0.02, it turned into some kind of iPad/tablet structure, and at <i>t</i> = 0.06, into a laptop with a charger. At <i>t</i> = 0.10, it looks just a bit realistic, though not completely, with weird symbols at the bottom.</p>
        <p><strong>Hand-drawn image 2:</strong> I made a blue drawing of a bowling ball. It was interesting to see that it was first transformed into a woman with an Afro-like hairstyle and, at <i>t</i> = 0.06, into something like carrom board pieces, which look a bit realistic. Again, at <i>t</i> = 0.10, it looks the best, according to me.</p>
      </div>,
      "3.2 Text-Guided Image Editing": <div className="space-y-4">
        <ul className="ml-6 list-disc space-y-3">
          <li>For the Campanile, at <i>t</i> = 0.02 to 0.04, it is a rocket on a launch pad. From <i>t</i> = 0.06 to 0.14, the tower turns into a white rocket but keeps the same framing. By 0.25 to 0.50, it is mostly just the tower again.</li>
          <li>For the parrot, at low <i>t</i> you get a clear toucan. At <i>t</i> = 0.14, it is a toucan-parrot mix that keeps the original colors. At 0.25 to 0.50, it is the parrot with a less “painty” look, but at <i>t</i> = 0.50, it is a bit distorted at the beak. The prompt I used was “a painting of a toucan on a branch.”</li>
          <li>For the lighthouse image, at low <i>t</i>, it is a lighthouse in a desert. At mid <i>t</i>, it is a lighthouse with the original’s trees and layout. By 0.50, it is again almost the original scene.</li>
        </ul>
        <p className="mt-4">I noticed that when <i>t</i> is lower, the result follows the prompt. When <i>t</i> is higher, the original is more visible, and mid <i>t</i> (around 0.06 to 0.14) is where the best mix of both worlds is.</p>
      </div>,
      "3.3 Visual Anagrams": <div className="max-w-4xl space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-blue-600">For this part, my prompts were as follows:</p>
        <ol className="ml-6 list-decimal space-y-3">
          <li>For the first image, the upright prompt was “an oil painting of a vintage red pickup truck,” and the rotated prompt was “an oil painting of a red wooden barn.”</li>
          <li>For the second image, the upright prompt was “an oil painting of a stag with antlers,” and the rotated prompt was “an oil painting of an oak tree in winter.”</li>
        </ol>
        <p className="mt-4">The truck and barn one was a decent result, and I could easily see the barn and the vintage truck. The brown liquid at the bottom of the car acts as the roof when flipped, and the red color of the barn works well when flipped, creating the illusion. I think the only weird part was the entrance, as that didn’t translate that well. The stag and tree one worked beautifully: the antlers became branches, and the face became the trunk. I think this one was the best result, as the empty branches work well as antlers.</p>
      </div>,
      "3.4 Hybrid Images": <div className="space-y-4">
        <div className="space-y-2"><p className="font-semibold text-slate-800"><strong>Image 1</strong></p><p>Hybrid image prompts:</p><ul className="ml-6 list-disc space-y-1"><li>Close: “a lithograph of a wolf howling”</li><li>Far: “a lithograph of a skull”</li></ul><p>When I looked at the image, the wolf was howling. When I looked at it from afar, it looked like a skull.</p></div>
        <div className="space-y-2"><p className="font-semibold text-slate-800"><strong>Image 2</strong></p><p>Hybrid image prompts:</p><ul className="ml-6 list-disc space-y-1"><li>Close: “an oil painting of a pigeon”</li><li>Far: “an oil painting of a mountain peak with snow”</li></ul><p>The image looks like a pigeon up close, and then it looks like a snowy mountain peak.</p></div>
        <p>What I noticed was that it was important to have similar shapes, because I tried doing a cow face and forest, but it didn’t come out so well. To create a hybrid, I kept the low frequencies of one prompt’s velocity and added the high frequencies of the other (its prediction minus its blur). I then used that combined velocity in the update. So the image looks like the low-frequency prompt from far away and the high-frequency prompt up close.</p>
      </div>,
      "Reflection": <p>For Part A the image editing stuff was super cool, it was interesting to see my images become the randomest object and how different it showed various different images. I also noticed that CFG made the portraits cleaner, but they all started looking the same though. The hybrids and anagrams took the most trial and error. They only worked when the two prompts had  possibly similar shapes.</p>
    };
    const partBScreenshotImages = (folder, labels) => labels.map(([fileName, label]) => ({
      src: `/cvproj/proj3-part-b/${folder}/${encodeURIComponent(fileName)}`,
      label
    }));
    const partBDiagram = (fileName, label) => ({
      src: `/cvproj/proj3-part-b/diagrams/${fileName}`,
      label
    });
    const partBIntro = <p>In this part our goal is to train our model on the handwritten dataset from MNIST. Specifically we are training a flow matching model here. We are making a Unet, then adding time conditioning to Unet and then class conditioning to our Unet.</p>;
    const partBWriteups = {
      "Part 1: Training a Single-Step Denoising UNet": <p>We first startup with a one step denoiser, this means given an image , we train denoiser so that it can map the image to clean image. To achieve this we use a L2 loss. Here D = Denoiser, z = given image and x is the clean image</p>,
      "1.1 Implementing the UNet": <p>In this task I implemented the denoiser as an unconditional U-Net. To do this we use downsample and upsample blocks with skip connections. We take the input and then keep on downsampling until we reaches a 7x7 resolution. This then flattened into a 1x1 tensor and then unflattened back to 7x7 using a transposed convolution, I then upsample it back to the original. Skip connections are used to preserve details that might be lost from before. The goal is to learn the patterns  when the image is shrinked and then expand to original.</p>,
      "1.2 Using the UNet to Train a Denoiser": <ul className="list-disc pl-6"><li>I added noise using sigma values of  0.0, 0.2, 0.4, 0.5, 0.6, 0.8, and 1.0. The digits stay readable up to 0.4, then it gets difficult around 0.5 to 0.6, and later are covered in noise.</li></ul>,
      "1.2.1 Training": <p> The loss drops fast in the first couple hundred steps and flattens at about 0.01. After epoch 1 the denoised digits are already clean, and epoch 5 is a little sharper. The batch size was 256, Adam learning rate was 1e-4, hidden dimension was 128 and noise sigma 0.5. I used MSE loss for output and clean image comparison for the plot.</p>,
      "1.2.2 Out-of-Distribution Testing": <p>It works well up to about sigma = 0.6. At sigma = 0.8 the strokes break and get distorted, and at the highest noise the digits are badly damaged. It was only trained at sigma  0.5, so it struggles with higher noise.</p>,
      "1.2.3 Denoising Pure Noise": <div className="space-y-4"><p>At epoch 1 and epoch 5, every output is the super blurry structure and it doesn't matter what the input noise is. Another thing was that the Loss plateaus at about 0.07. Pure noise tells the model nothing about which digit to draw, so under MSE the best it can do is output the centroid. This is why one-step denoising can't generate different digits.</p><p>The stats used here were Dimensions 128, 5 epochs, batch size 256 and learning rate 1e-4. Input here was gaussian noise and the target we were trying for was a clean image.</p></div>,
      "Part 2: Training a Flow Matching Model": <p>In this part, I train a time-conditioned U-Net to predict the velocity between noise and clean MNIST images. During training, I sample a time <i>t</i>, interpolate between a noise image and a clean image, and train the network to predict the target velocity. To generate digits, I start with pure noise and repeatedly apply Euler updates using the predicted velocity, gradually moving toward a clean image.</p>,
      "2.1 Adding Time Conditioning to UNet": <p>I added time conditioning with two FCBlocks that embed the normalized t. The output of the first multiplies the unflatten features, and the second multiplies the first upsampled features. That way the network knows how noisy its input is.</p>,
      "2.2 Training the UNet": <div className="space-y-4"><p>What I observed was that the loss starts very high and then drops, and then stays flat at a low value. One key thing to notice is that flow matching loss never gets near zero, the explanation for this is as the noise component of the target is unpredictable, it would never be perfect.</p><p>The stats used here were 10 epochs, batch size 64, dimensions 64 and learning rate 1e-2 (exponential decay) and sampling had 50 euler steps</p></div>,
      "2.3 Sampling from the UNet": <p>At epoch 1 the samples are just scribbles that don't look like digits, kind of like a kid drew them. By epoch 5 a lot of them are recognizable, and by epoch 10 they're cleaner with smoother strokes. A few are still ambiguous or malformed. I think that's because the model has no class label, so it has to decide which digit to draw and draw it at the same time.</p>,
      "2.4 Class Conditioning": <p>I added class conditioning to the time-conditioned UNet with two more FCBlocks that take a one-hot class vector. Then  their job is to modulate the unflatten features and the first upsampled features. This is similar to what time does. During sampling I run the model with and without the class and combine them with gamma = 5.</p>,
      "2.5 Training the UNet": <div className="space-y-4"><p>The loss drops super fast in the starting steps, then it stays flatter, almost the same as the time-only curve. One thing to notice here is that it never gets close to zero. This is because the target includes random noise the model can't predict to the exact degree.</p><p>The stats uses for this were: 10 epochs , with dimensions 64, batch size 64, learning rate at 1e-2 with the exponential decay schedule.</p></div>,
      "2.6 Sampling from the UNet": <div className="space-y-4"><p>When I looked at epoch 1 there were still weird digits present, but most were good. When we reach epoch 5 and 10 all ten classes, the results get clearer and easy to decipher. It gave us better result when comparing it to time-only UNet as the labels and CFG remove the guessing about the digit and makes it easier to predict</p><p>For the scenario with the scheduler removed. I trained a model for 10 epochs with a constant learning rate of 1e-3. I picked this because after some research about torch adam I found this is where the scheduler brings learning rate by the last epoch. Everything else was the same. Both came out pretty good, with a few minor weird notches. If you were to ask me blindly which one is which, I couldn't have guessed. The loss curve for no-scheduler shows it starts way lower, around 1.25, and flattens out like with scheduler.</p></div>,
      "Reflection": <p>I think the important thing I observed was that the one-step denoiser works for cleaning up noisy digits, but when the input is pure noise it just outputs the average digit. In Flow matching though it  fixes this by predicting a small velocity at each step instead of the whole image at once, so that we get sharp and also varied digits. Class Conditioning was also super interesting as  the time-only model still made some weird digits, but adding class labels and CFG made it significantly better. I learned the key is to have enough iteration and not to make big jumps.</p>
    };
    const partBSections = [
      {
        title: "Part 1: Training a Single-Step Denoising UNet",
        images: [partBDiagram("1.png", "Training loss equation")]
      },
      {
        title: "1.1 Implementing the UNet",
        images: [
          partBDiagram("1_1.png", "UNet architecture"),
          partBDiagram("1_1_2.png", "UNet operations")
        ]
      },
      {
        title: "1.2 Using the UNet to Train a Denoiser",
        caption: "Figure 1.2: Same digits with noise at sigma = 0.0, 0.2, 0.4, 0.5, 0.6, 0.8, 1.0 (one row per sigma)",
        images: ["0.0", "0.2", "0.4", "0.5", "0.6", "0.8", "1.0"].map((sigma) => ({
          src: `/cvproj/proj3-part-b/part1_2/sigma-${sigma}.png`,
          label: `σ = ${sigma}`
        }))
      },
      {
        title: "1.2.1 Training",
        images: partBScreenshotImages("1_2_1", [
          ["epoch1.png", "Figure 1.2.1(a): Denoising results on the test set after epoch 1 (rows: clean, noisy sigma = 0.5, denoised)"],
          ["epoch5.png", "Figure 1.2.1(b): Same after epoch 5"],
          ["curve.png", "Figure 1.2.1(c): Training loss for the denoiser (sigma = 0.5). Blue is loss per step, orange is the 100-step moving average"]
        ])
      },
      {
        title: "1.2.2 Out-of-Distribution Testing",
        caption: "Figure 1.2.2: Denoiser output on test digits at sigma = 0.0, 0.2, 0.4, 0.5, 0.6, 0.8, 1.0 (one row per sigma)",
        images: partBScreenshotImages("1_2_2", [
          ["Screenshot 2026-10-22 at 4.16.00 PM.png", "σ = 0.0"],
          ["Screenshot 2026-10-22 at 4.16.12 PM.png", "σ = 0.2"],
          ["Screenshot 2026-10-22 at 4.16.43 PM.png", "σ = 0.4"],
          ["Screenshot 2026-10-22 at 4.17.00 PM.png", "σ = 0.5"],
          ["Screenshot 2026-10-22 at 4.17.20 PM.png", "σ = 0.6"],
          ["Screenshot 2026-10-22 at 4.17.29 PM.png", "σ = 0.8"],
          ["Screenshot 2026-10-22 at 4.17.37 PM.png", "σ = 1.0"]
        ])
      },
      {
        title: "1.2.3 Denoising Pure Noise",
        images: partBScreenshotImages("1_2_3", [
          ["e1.png", "Figure 1.2.3(a): Pure-noise denoiser outputs after epoch 1 (top: noise input, bottom: output)"],
          ["e5.png", "Figure 1.2.3(b): Same after epoch 5"],
          ["Screenshot 2026-10-22 at 4.33.25 PM.png", "Figure 1.2.3(c): Training loss for denoising pure noise"]
        ])
      },
      {
        title: "Part 2: Training a Flow Matching Model",
        images: []
      },
      {
        title: "2.1 Adding Time Conditioning to UNet",
        images: [
          partBDiagram("2_1.png", "Time-conditioned UNet"),
          partBDiagram("2_1_1.png", "Conditioning block")
        ]
      },
      {
        title: "2.2 Training the UNet",
        images: [
          partBDiagram("2_2.png", "Training algorithm"),
          ...partBScreenshotImages("2_2", [["Screenshot 2026-10-22 at 4.44.06 PM.png", "Figure 2.2: Training loss for the time-conditioned UNet"]])
        ]
      },
      {
        title: "2.3 Sampling from the UNet",
        images: [
          partBDiagram("2_3.png", "Sampling algorithm"),
          ...["new1.png", "new2.png", "new3.png"].map((fileName, index) => ({
            src: `/cvproj/proj3-part-b/2_2/2_3/${fileName}`,
            label: [`Figure 2.3(a): Time-conditioned samples after epoch 1`, "Figure 2.3(b): After epoch 5", "Figure 2.3(c): After epoch 10"][index]
          }))
        ]
      },
      {
        title: "2.4 Class Conditioning",
        images: [partBDiagram("2_4_class_conditional_training.png", "Class-conditional training algorithm")]
      },
      {
        title: "2.5 Training the UNet",
        images: partBScreenshotImages("2_5", [
          ["Screenshot 2026-10-22 at 5.04.51 PM.png", "Figure 2.5(a): Training loss for the class-conditioned UNet (with scheduler)"],
          ["Screenshot 2026-10-22 at 5.05.12 PM.png", "Figure 2.5(b): Training loss for the class-conditioned UNet without the scheduler (constant lr = 1e-3)"]
        ])
      },
      {
        title: "2.6 Sampling from the UNet",
        caption: "Four samples of each digit, with CFG gamma = 5.",
        images: [
          partBDiagram("2_6.png", "Class-conditioned sampling algorithm"),
          ...partBScreenshotImages("2_5", [
            ["Screenshot 2026-10-22 at 5.05.27 PM.png", "Figure 2.6(a): Class-conditioned samples after epoch 1"],
            ["Screenshot 2026-10-22 at 5.05.38 PM.png", "Figure 2.6(b): After epoch 5"],
            ["Screenshot 2026-10-22 at 5.05.52 PM.png", "Figure 2.6(c): After epoch 10"],
            ["Screenshot 2026-10-22 at 5.06.02 PM.png", "Figure 2.6(d): After epoch 10 without the scheduler (constant lr = 1e-3)"]
          ])
        ]
      },
      {
        title: "Reflection",
        images: []
      }
    ];

    return (
      <main className="relative min-h-screen bg-[#f8f8f8] text-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-light text-slate-600 hover:text-blue-600 transition-colors mb-10">
            <ArrowLeft size={16} /> Back to Computer Vision projects
          </Link>
          <article className="max-w-5xl">
            <header className="mb-10 pb-6 border-b border-slate-200">
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-blue-600 mb-4">Project 3 · Parts A & B</p>
              <h1 className="mt-2 text-[clamp(2.25rem,4vw,4.5rem)] font-light leading-[1.0] tracking-[-0.05em] text-slate-800">Fun with Flow Models</h1>
            </header>
            <div className="space-y-10">
              {["A", "B"].map((part) => (
                <section key={part} className="py-4">
                  <h2 className="text-[clamp(1.75rem,2.5vw,3rem)] font-light tracking-[-0.04em] leading-[1.1] text-slate-900 mb-8 pb-3 border-b border-slate-200">Part {part}</h2>
              {part === "A" && <div className="mb-8 mt-4 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">{partAIntro}</div>}
              {part === "B" && <div className="mb-8 mt-4 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">{partBIntro}</div>}
              {part === "A" ? (
                <div className="space-y-10">
                  {partASections.map(({ title, images }, index) => (
                    <section key={title} className={index > 0 ? "border-t border-slate-200 pt-8" : ""}>
                      <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">{title}</h3>
                      <div className="mb-6 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">{partAWriteups[title]}</div>
                      <div className="space-y-8">
                        {title === "3.4 Hybrid Images" ? [
                          ["3_4a.png", "3_4a_64.png", "Figure 3.4(a): Hybrid image. Close: \"a lithograph of a wolf howling\"; far: \"a lithograph of a skull\" (full size and shrunk)"],
                          ["3_4b.png", "3_4b_64.png", "Figure 3.4(b): Hybrid image. Close: \"an oil painting of a pigeon\"; far: \"an oil painting of mountain peak with snow\" (full size and shrunk)"]
                        ].map(([original, small, label]) => (
                          <figure key={original} className="w-full max-w-5xl mx-auto bg-white p-4 rounded-lg border border-slate-300 text-center">
                            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                              <div className="min-w-0 rounded-md border border-slate-200 bg-slate-50 p-2">
                                <img src={`/cvproj/proj3-part-a/${original}`} alt={`Project 3A: ${label} original image`} className="block w-full max-h-[32rem] object-contain rounded" loading="lazy" />
                              </div>
                              <div className="flex flex-col items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-2">
                                <img src={`/cvproj/proj3-part-a/${small}`} alt={`Project 3A: ${label} 64 by 64 image`} className="block w-16 h-16 object-contain border border-slate-300 rounded bg-white" loading="lazy" />
                                <span className="text-[10px] text-slate-500">64 × 64</span>
                              </div>
                            </div>
                            <figcaption className="mt-2 text-xs text-slate-500 italic">{label}</figcaption>
                          </figure>
                        )) : images.map((fileName) => (
                          <figure key={fileName} className="w-full max-w-3xl mx-auto bg-white p-3 rounded-lg border border-slate-200 text-center">
                            <img src={`/cvproj/proj3-part-a/${encodeURIComponent(fileName)}`} alt={`Project 3A: ${partAImageLabels[fileName] || "additional image"}`} className="block w-full max-h-[32rem] object-contain rounded" loading="lazy" />
                            {partAImageLabels[fileName] && <figcaption className="mt-2 text-xs text-slate-500 italic">{partAImageLabels[fileName]}</figcaption>}
                          </figure>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="space-y-10">
                  {partBSections.map(({ title, images, caption }, index) => (
                    <section key={title} className={index > 0 ? "border-t border-slate-200 pt-8" : ""}>
                      <h3 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-light tracking-[-0.03em] leading-[1.2] text-slate-900 mb-4">{title}</h3>
                      <div className="mb-6 text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-[1.6] text-slate-600">{partBWriteups[title]}</div>
                      <div className="space-y-8">
                        {images.map(({ src, label }) => (
                          <figure key={src} className="w-full max-w-3xl mx-auto bg-white p-3 rounded-lg border border-slate-200 text-center">
                            <img src={src} alt={`${title}: ${label}`} className="block w-full max-h-[32rem] object-contain rounded" loading="lazy" />
                            <figcaption className="mt-2 text-xs text-slate-500 italic">{label}</figcaption>
                          </figure>
                        ))}
                        {caption && <p className="mx-auto max-w-3xl text-center text-xs text-slate-500 italic">{caption}</p>}
                      </div>
                    </section>
                  ))}
                </div>
              )}
                </section>
              ))}
            </div>
          </article>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <Link to="/cvproj" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors mb-12"><ArrowLeft size={16} /> Back to Computer Vision projects</Link>
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 mb-3">{project.label}</p>
      <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{project.title}</h1>
      <p className="text-lg text-slate-600 leading-relaxed mt-6">{project.description}</p>
      <div className="mt-8 pt-5 border-t border-slate-200 text-sm text-slate-500"><span className="font-semibold text-slate-700">Stack:</span> {project.tech}</div>
    </main>
  );
};

export default CVProjectDetail;
