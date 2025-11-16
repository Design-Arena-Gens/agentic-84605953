export async function extractTextFromPDF(file: File): Promise<string> {
  // Dynamic import to avoid SSR issues and only load in browser
  const pdfjs: any = await import("pdfjs-dist");
  // Use CDN worker for simplicity across environments
  // Ensure this matches the installed version to avoid incompatibility
  const WORKER_VERSION = "4.6.82";
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${WORKER_VERSION}/pdf.worker.min.js`;

  const data = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings: string[] = (content.items || [])
      .map((it: any) => (typeof it.str === "string" ? it.str : ""));
    // Join with spaces and add page separator
    const text = strings.join(" ").replace(/\s+/g, " ").trim();
    if (text) pageTexts.push(text);
  }

  return pageTexts.join("\n\n");
}
