/* Certificates and study notes: the only file to edit when you add a chapter or a certificate.

   A chapter is one self-contained HTML page at  study/<cert slug>/<chapter slug>/index.html
   Any other file you drop in that folder (a PDF cheatsheet, a .md, an .xlsx) is listed as an extra download.

   Add a chapter:
     1. Put the page in its folder, e.g. study/aws-ml-engineer/module-3/index.html
     2. Add (or un-plan) its entry in `chapters` below, with the exam tasks it covers.
     3. node tools/build.mjs   then commit and push.
   A chapter whose page does not exist yet shows on the site as "Coming", so you can list the
   whole plan ahead and the progress bars fill in as the pages land.

   Add a certificate: copy the object in CERTS, give it a new slug, and create study/<slug>/.
   status: 'preparing' | 'certified' | 'planned'. When you pass, set status 'certified',
   earned: 'YYYY-MM' and credential: '<Credly or verification URL>'. */

export const CERTS = [
  {
    slug: 'aws-ml-engineer',
    file: 'aws-mla',                       // prefix for downloaded file names: aws-mla-module-1.html
    name: 'AWS Certified Machine Learning Engineer – Associate',
    short: 'AWS ML Engineer Associate',
    issuer: 'Amazon Web Services',
    code: 'MLA-C02',
    status: 'preparing',
    started: '2026-11',
    earned: null,
    credential: null,
    guide: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/',
    blurb: 'Building, deploying and running ML on AWS: data ingestion and features, training and tuning on SageMaker, deployment and CI/CD, then monitoring, cost and security.',
    format: 'Each chapter has a one-screen cheatsheet, flowcharts for the decisions the exam tests, small interactive tools, a hands-on project and practice questions with explanations.',
    // The exam guide's domains and task statements. Chapters map onto these by task id.
    syllabus: [
      { id: '1', name: 'Data preparation for ML and AI', tasks: [
        ['1.1', 'Collect and store data'],
        ['1.2', 'Transform data, engineer features and pre-process'],
        ['1.3', 'Validate data quality and manage bias'],
      ] },
      { id: '2', name: 'ML model and foundation model development', tasks: [
        ['2.1', 'Choose modeling approaches for ML and AI'],
        ['2.2', 'Train, fine-tune and customize models'],
        ['2.3', 'Analyze and evaluate ML and AI performance'],
      ] },
      { id: '3', name: 'Deployment and orchestration of ML and AI workflows', tasks: [
        ['3.1', 'Manage deployment infrastructure'],
        ['3.2', 'Provision and configure resources'],
        ['3.3', 'Automate orchestration and CI/CD pipelines'],
      ] },
      { id: '4', name: 'Operating, monitoring and securing ML and AI solutions', tasks: [
        ['4.1', 'Monitor model inference and performance'],
        ['4.2', 'Optimize infrastructure cost and performance'],
        ['4.3', 'Secure ML and AI workloads and endpoints'],
      ] },
    ],
    chapters: [
      { n: 1, slug: 'module-1', title: 'Ingest and store', tasks: ['1.1'], added: '2026-11-28',
        desc: 'S3, EFS or FSx; storage classes and lifecycle cost; Kinesis, Firehose, MSK and Flink; Parquet and partitions; Glue catalog; encryption and replication; vector stores and Feature Store ingestion.' },
      { n: 2, slug: 'module-2', title: 'Data preparation and features', tasks: ['1.2', '1.3'], added: '2026-11-28',
        desc: 'Class imbalance, EDA, cleaning, scaling and encoding, target leakage, Data Wrangler, Feature Store, Clarify bias metrics, PII masking and data prep for RAG and fine-tuning.' },
      { n: 3, slug: 'module-3', title: 'Algorithms and training', tasks: ['2.1', '2.2'], added: '2026-11-28',
        desc: 'Problem framing, SageMaker built-in algorithms, training jobs, rare classes and PR-AUC, validation splits, MLflow tracking, Script Mode, distributed training, Spot and training security, plus AI services and foundation-model choices.' },
      { n: 4, slug: 'module-4', title: 'Tuning and evaluation', tasks: ['2.3'], added: '2026-11-28',
        desc: 'Automatic Model Tuning strategies and warm start, metrics for rare classes, choosing a threshold from costs or capacity, comparing models, training diagnostics, SHAP, post-training bias metrics, Model Registry approval, and evaluating generative AI and RAG.' },
    ],
  },
];
