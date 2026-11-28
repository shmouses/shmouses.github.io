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
      { id: '1', name: 'Data preparation for ML', tasks: [
        ['1.1', 'Ingest and store data'],
        ['1.2', 'Transform data and engineer features'],
        ['1.3', 'Ensure data integrity and prepare data for modeling'],
      ] },
      { id: '2', name: 'ML model development', tasks: [
        ['2.1', 'Choose a modeling approach'],
        ['2.2', 'Train and refine models'],
        ['2.3', 'Analyze model performance'],
      ] },
      { id: '3', name: 'Deployment and orchestration', tasks: [
        ['3.1', 'Select deployment infrastructure'],
        ['3.2', 'Create and script infrastructure'],
        ['3.3', 'Automate with CI/CD pipelines'],
      ] },
      { id: '4', name: 'Monitoring, maintenance and security', tasks: [
        ['4.1', 'Monitor model inference'],
        ['4.2', 'Monitor and optimize infrastructure and cost'],
        ['4.3', 'Secure AWS resources'],
      ] },
    ],
    chapters: [
      { n: 1, slug: 'module-1', title: 'Ingest and store', tasks: ['1.1'], added: '2026-11-28',
        desc: 'S3, EFS or FSx; storage classes and lifecycle cost; Kinesis, Firehose, MSK and Flink; Parquet and partitions; Glue catalog; encryption and replication; vector stores and Feature Store ingestion.' },
      { n: 2, slug: 'module-2', title: 'Data preparation and features', tasks: ['1.2', '1.3'], added: '2026-11-28',
        desc: 'Class imbalance, EDA, cleaning, scaling and encoding, target leakage, Data Wrangler, Feature Store, Clarify bias metrics, PII masking and data prep for RAG and fine-tuning.' },
    ],
  },
];
