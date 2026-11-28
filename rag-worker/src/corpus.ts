/* The live demo's corpus. Two kinds of document:
   - Papers: abstracts of Shayan's open-access papers. S1, S3 and S4 are CC BY 4.0 and quoted
     verbatim with attribution. S2 carries arXiv's standard licence, so it is represented by a
     paraphrase written for this site, and labelled as one.
   - Profile: Shayan's own text from shmouses.github.io about his work.
   Each document is split into sentences; Claude cites whole sentences. */

export interface Doc {
  id: string;
  kind: "paper" | "profile";
  title: string;
  source: string; // stable URL shown to the reader
  venue: string;
  licence: string; // "CC BY 4.0", "paraphrase", or "site text"
  sentences: string[];
}

export const CORPUS: Doc[] = [
  {
    id: "S1",
    kind: "paper",
    title: "Human-AI synergy in adaptive active learning for continuous lithium carbonate crystallization optimization",
    source: "https://arxiv.org/abs/2507.19316",
    venue: "Digital Discovery, 2025",
    licence: "CC BY 4.0",
    sentences: [
      "As demand for high-purity lithium surges with the growth of the electric vehicle (EV) industry, cost-effective extraction from lower-grade North American sources like the Smackover Formation is critical.",
      "These resources, unlike high-purity South American brines, require innovative purification techniques to be economically viable.",
      "Continuous crystallization is a promising method for producing battery-grade lithium carbonate, but its optimization is challenged by a complex parameter space and limited data.",
      "This study introduces a Human-in-the-Loop (HITL) assisted active learning framework to optimize the continuous crystallization of lithium carbonate.",
      "By integrating human expertise with data-driven insights, our approach accelerates the optimization of lithium extraction from challenging sources.",
      "Our results demonstrate the framework's ability to rapidly adapt to new data, significantly improving the process's tolerance to critical impurities like magnesium from the industry standard of a few hundred ppm to as high as 6000 ppm.",
      "This breakthrough makes the exploitation of low-grade, impurity-rich lithium resources feasible, potentially reducing the need for extensive pre-refinement processes.",
      "By leveraging artificial intelligence, we have refined operational parameters and demonstrated that lower-grade materials can be used without sacrificing product quality.",
      "This advancement is a significant step towards economically harnessing North America's vast lithium reserves, such as those in the Smackover Formation, and enhancing the sustainability of the global lithium supply chain.",
    ],
  },
  {
    id: "S2",
    kind: "paper",
    title: "Artificial intelligence-enabled optimization of battery-grade lithium carbonate production",
    source: "https://arxiv.org/abs/2402.07000",
    venue: "Digital Discovery, 2024",
    licence: "paraphrase",
    sentences: [
      "Paraphrase: demand for battery-grade lithium is projected to grow roughly fourfold by 2035, and about half of today's supply comes from brines.",
      "Paraphrase: brine lithium is converted from a chloride into lithium carbonate in a step called softening, which conventionally uses sodium or potassium salts and adds to carbon emissions.",
      "Paraphrase: the study instead uses carbon dioxide gas as the carbonating reagent, so the softening step also captures CO2.",
      "Paraphrase: an active-learning-driven high-throughput method was used to capture CO2 and convert it to lithium carbonate quickly.",
      "Paraphrase: the model tracked only the elemental concentrations of carbon, lithium and nitrogen, avoiding the complexity of modelling ion speciation equilibria.",
      "Paraphrase: the result is an optimized lithium carbonate process that uses captured CO2 and improves the carbon efficiency of the battery metal supply chain.",
    ],
  },
  {
    id: "S3",
    kind: "paper",
    title: "Alignment-invariant signal reality reconstruction in hyperspectral imaging using a deep convolutional neural network architecture",
    source: "https://www.nature.com/articles/s41598-022-22264-3",
    venue: "Scientific Reports, 2022",
    licence: "CC BY 4.0",
    sentences: [
      "The energy resolution in hyperspectral imaging techniques has always been an important matter in data interpretation.",
      "In many cases, spectral information is distorted by elements such as instruments' broad optical transfer function, and electronic high frequency noises.",
      "In the past decades, advances in artificial intelligence methods have provided robust tools to better study sophisticated system artifacts in spectral data and take steps towards removing these artifacts from the experimentally obtained data.",
      "This study evaluates the capability of a recently developed deep convolutional neural network script, EELSpecNet, in restoring the reality of a spectral data.",
      "The particular strength of the deep neural networks is to remove multiple instrumental artifacts such as random energy jitters of the source, signal convolution by the optical transfer function and high frequency noise at once using a single training data set.",
      "Here, EELSpecNet performance in reducing noise, and restoring the original reality of the spectra is evaluated for near zero-loss electron energy loss spectroscopy signals in Scanning Transmission Electron Microscopy.",
      "EELSpecNet demonstrates to be more efficient and more robust than the currently widely used Bayesian statistical method, even in harsh conditions (e.g. high signal broadening, intense high frequency noise).",
    ],
  },
  {
    id: "S4",
    kind: "paper",
    title: "Switching speed limits in electrically driven VO2 structural Mott-Peierls transition",
    source: "https://www.nature.com/articles/s41467-026-69904-0",
    venue: "Nature Communications, 2026",
    licence: "CC BY 4.0",
    sentences: [
      "Mott materials are archetypal quantum systems actively explored as next-generation electronic and photonic platforms, with potential applications spanning non-Von Neumann computing, robotics, energy storage, and microwave technologies.",
      "Among these, vanadium dioxide (VO2) has emerged as one of the most intensively studied compounds, owing to its sharp, near-room-temperature insulator-to-metal phase transition.",
      "VO2 also serves as a benchmark system for testing cutting-edge theories and experimental techniques.",
      "Here, we directly visualize the electrically driven transition dynamics in VO2 using a microwave-driven, frequency-tunable pulsed transmission electron microscope that combines nanometer spatial and picosecond temporal resolution.",
      "Under high-frequency (MHz-GHz) excitation, we capture the ultrafast nucleation, propagation, and dissolution of metallic domains within an operating device over millions of reversible cycles.",
      "We observe the ultrafast formation of consistent metallic nuclei beneath the electrodes, followed by the propagation of a structural phase front at 4.54 nm/ns.",
      "Our experiments show that phonon-mediated structural recovery ultimately limits reversible switching of VO2 at GHz frequencies, and that a tunable regime for reversible operation spans from kHz to GHz through device engineering.",
      "Beyond VO2, our approach provides a powerful framework for probing non-equilibrium structural transformations in correlated and functional materials under realistic electrical stimuli.",
    ],
  },
  {
    id: "P1",
    kind: "profile",
    title: "Sanofi: a multi-agent platform for scientific data",
    source: "https://shmouses.github.io/#case-sanofi",
    venue: "shmouses.github.io, Selected work",
    licence: "site text",
    sentences: [
      "Shayan Mousavi is a Senior Data and AI Engineer and tech lead for R&D AI products at Sanofi in Toronto, since 2025.",
      "He leads a team of three GenAI engineers building an orchestrator-and-specialist platform for bulk ingestion and analysis of scientific data, on Amazon Bedrock and Bedrock AgentCore.",
      "Hybrid retrieval, graph databases and domain ontologies do the semantic triage.",
      "An observability stack tracks drift, token cost and latency, and human-in-the-loop fallbacks are designed in for both GxP and non-GxP use.",
      "He moved an active-learning discovery platform from experimental models into a product with real APIs and routing.",
      "He advises the wider product portfolio through architecture decision records.",
      "He owns the AWS foundation in Terraform and the CI/CD pipelines that make large language models deployable and GxP-compliant.",
    ],
  },
  {
    id: "P2",
    kind: "profile",
    title: "National Research Council Canada: the Digital Fabric, AutoMatOOr, RE.Inform.ED and SokeGraph",
    source: "https://shmouses.github.io/#case-nrc",
    venue: "shmouses.github.io, Selected work",
    licence: "site text",
    sentences: [
      "From 2024 to 2025 Shayan was Program Technical Lead in AI and Lead Applied AI Scientist at the National Research Council Canada.",
      "He set the AI strategy for the roughly $60M Materials for Clean Fuels programme.",
      "He architected the Digital Fabric, an ecosystem that connects autonomous AI systems to laboratory hardware across institutions.",
      "As product owner and lead developer he built AutoMatOOr, an agentic orchestrator that runs the design, make, test, analyze loop end to end.",
      "As product owner and lead developer he built RE.Inform.ED, an agentic RAG system that reads scientific literature and returns structured knowledge.",
      "He co-developed SokeGraph, which uses language models to build domain knowledge graphs so researchers can query by concept instead of keyword.",
      "SokeGraph won Best Invention of the Year at the 2025 Clean Energy Innovation Excellence Awards.",
      "He also built Bayesian ML, active learning and NSGA-II workflows for battery material processes.",
    ],
  },
  {
    id: "P3",
    kind: "profile",
    title: "Natural Resources Canada: human-in-the-loop active learning for lithium",
    source: "https://shmouses.github.io/#case-nrcan",
    venue: "shmouses.github.io, Selected work",
    licence: "site text",
    sentences: [
      "From 2022 to 2024 Shayan was an AI Researcher in Bayesian machine learning and human-in-the-loop systems at Natural Resources Canada.",
      "He built a Bayesian active learning workflow that folds expert feedback into the model, for mineral composition spaces too sparse to search by brute force.",
      "An active-learning redesign of a high-throughput lithium refinement step raised its efficiency by 20%, and that process now runs in an industry partner's operations.",
      "The work led to two first-author papers in Digital Discovery, in 2024 and 2025.",
    ],
  },
  {
    id: "P4",
    kind: "profile",
    title: "Training and research: PhD, spectroscopy and imaging",
    source: "https://shmouses.github.io/about/",
    venue: "shmouses.github.io, About",
    licence: "site text",
    sentences: [
      "Shayan holds a PhD from McMaster University in applied AI for computational materials science, covering computer vision, AI-driven discovery and design, and autonomy.",
      "At the Canadian Centre for Electron Microscopy he built EELSpecNet for spectral deconvolution, a Bayesian MCMC tool for peak tracking in in-situ X-ray diffraction, and SPDFEM for 3D electromagnetic field simulation.",
      "As a visiting researcher at the Canadian Light Source he worked on super-resolution of synchrotron hyperspectral images.",
      "He holds a BSc in materials science with a secondary stream in theoretical mathematics from Sharif University of Technology.",
    ],
  },
  {
    id: "P5",
    kind: "profile",
    title: "Harnesses and loop engineering, including ScrumScribe",
    source: "https://shmouses.github.io/harnesses/",
    venue: "shmouses.github.io, Harnesses",
    licence: "site text",
    sentences: [
      "At Sanofi Shayan builds cross-product harnesses that put agents to work across the lifecycle of life sciences tools: product and scrum, architecture, infrastructure, GenAI development, deployment and production.",
      "ScrumScribe is his open-source, human-in-the-loop Claude Code harness that turns Product Owner conversations into scoped, testable Jira tickets.",
      "In ScrumScribe six read-only helper agents draft, only the orchestrator can write, and nothing is posted until two people approve it.",
      "A hook in ScrumScribe asks a human before any tool that can change Jira or Confluence.",
      "ScrumScribe is built on open Agent Skills, so it runs in Claude Code, Cursor and Codex.",
    ],
  },
];
