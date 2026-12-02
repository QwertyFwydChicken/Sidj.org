import { Question, SubjectId, SubjectInfo } from '../types/reviewer';

interface RawQuestionTuple {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  rationale: string;
}

interface RawSubjectDef {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  boardWeight: string;
  items: RawQuestionTuple[];
}

const RAW_SUBJECTS: RawSubjectDef[] = [
  {
    id: 'chem',
    name: 'Clinical Chemistry',
    shortName: 'Clin Chem',
    description: 'Enzymes, glucose, analytes, acid-base, instrumentation',
    boardWeight: '20% PRC Weight',
    items: [
      {
        prompt: 'Which enzyme is the most specific indicator of hepatocellular (liver) damage?',
        options: ['AST', 'ALT', 'CK-MB', 'Amylase'],
        correctIndex: 1,
        rationale: 'ALT is localized predominantly in hepatocyte cytoplasm, making it far more liver-specific than AST.',
      },
      {
        prompt: 'A fasting plasma glucose of at least what value is diagnostic of diabetes mellitus?',
        options: ['100 mg/dL', '110 mg/dL', '126 mg/dL', '140 mg/dL'],
        correctIndex: 2,
        rationale: 'Fasting plasma glucose ≥126 mg/dL (7.0 mmol/L) on two occasions or with classic symptoms meets ADA diagnostic criteria.',
      },
      {
        prompt: 'Beer-Lambert law states that absorbance is directly proportional to the ___',
        options: ['Wavelength', 'Concentration of the solute', 'Transmittance', 'Temperature'],
        correctIndex: 1,
        rationale: 'A = abc: absorbance increases linearly with molar absorptivity, light path length, and solute concentration.',
      },
      {
        prompt: 'What is the end product of purine metabolism in humans?',
        options: ['Urea', 'Creatinine', 'Uric acid', 'Ammonia'],
        correctIndex: 2,
        rationale: 'Humans lack the enzyme uricase, so purine catabolism terminates at uric acid.',
      },
      {
        prompt: 'Which additive inhibits glycolysis in blood collected for glucose testing?',
        options: ['Sodium fluoride', 'EDTA', 'Heparin', 'Sodium citrate'],
        correctIndex: 0,
        rationale: 'Sodium fluoride (gray-top tube) inhibits enolase in the glycolytic pathway to keep glucose concentrations stable.',
      },
      {
        prompt: 'Which is the most specific biochemical marker for acute myocardial infarction?',
        options: ['Cardiac troponin', 'AST', 'Total LDH', 'Total CK'],
        correctIndex: 0,
        rationale: 'Cardiac troponin I and T have nearly absolute myocardial tissue specificity and stay elevated for days.',
      },
      {
        prompt: 'The Jaffe reaction (alkaline picrate) is used to measure ___',
        options: ['Urea', 'Creatinine', 'Uric acid', 'Total bilirubin'],
        correctIndex: 1,
        rationale: 'Creatinine reacts with picric acid in an alkaline medium to form an orange-red Janovsky complex.',
      },
      {
        prompt: 'What is the major extracellular cation in human plasma?',
        options: ['Potassium', 'Sodium', 'Calcium', 'Magnesium'],
        correctIndex: 1,
        rationale: 'Sodium is the predominant extracellular cation (~135–145 mmol/L), while potassium is the primary intracellular cation.',
      },
      {
        prompt: 'In the Friedewald formula, LDL cholesterol is invalid when serum triglycerides exceed ___',
        options: ['150 mg/dL', '200 mg/dL', '400 mg/dL', '600 mg/dL'],
        correctIndex: 2,
        rationale: 'When triglycerides exceed 400 mg/dL, VLDL estimation (TG/5) becomes inaccurate and direct LDL measurement is required.',
      },
      {
        prompt: 'Which serum protein migrates fastest toward the anode at pH 8.6 during electrophoresis?',
        options: ['Albumin', 'Prealbumin (transthyretin)', 'Alpha-1 antitrypsin', 'Gamma globulin'],
        correctIndex: 1,
        rationale: 'Prealbumin migrates ahead of albumin toward the anode; albumin forms the largest anodal band.',
      },
      {
        prompt: 'Which condition causes a classic "beta-gamma bridging" pattern on serum protein electrophoresis?',
        options: ['Nephrotic syndrome', 'Hepatic cirrhosis', 'Acute inflammation', 'Multiple myeloma'],
        correctIndex: 1,
        rationale: 'Polyclonal elevation of IgA in hepatic cirrhosis merges the beta and gamma fractions into a continuous bridge.',
      },
      {
        prompt: 'What is the primary cause of pseudohyperkalemia in a routine serum specimen?',
        options: ['Lipemia', 'Hemolysis during venipuncture', 'Prolonged fasting', 'Sample refrigeration before centrifugation'],
        correctIndex: 1,
        rationale: 'Intracellular potassium is ~20–30 times higher than plasma potassium, so RBC lysis falsely elevates serum K+.',
      },
      {
        prompt: 'Which hormone decreases blood glucose by promoting cellular glucose uptake and glycogenesis?',
        options: ['Glucagon', 'Cortisol', 'Insulin', 'Epinephrine'],
        correctIndex: 2,
        rationale: 'Insulin, secreted by pancreatic beta cells, is the only primary hypoglycemic hormone.',
      },
      {
        prompt: 'In metabolic acidosis, arterial blood gas analysis typically shows ___',
        options: ['Low pH and low HCO3-', 'High pH and high HCO3-', 'Low pH and high pCO2', 'High pH and low pCO2'],
        correctIndex: 0,
        rationale: 'Metabolic acidosis is defined by decreased plasma bicarbonate (<22 mmol/L) resulting in decreased blood pH (<7.35).',
      },
      {
        prompt: 'Which analyte requires protection from light because UV radiation rapidly degrades it?',
        options: ['Creatinine', 'Bilirubin', 'Cholesterol', 'Calcium'],
        correctIndex: 1,
        rationale: 'Bilirubin undergoes photo-oxidation when exposed to light, causing falsely decreased values.',
      },
    ],
  },
  {
    id: 'hema',
    name: 'Hematology',
    shortName: 'Hematology',
    description: 'Blood cells, anemias, leukemias, hemostasis',
    boardWeight: '20% PRC Weight',
    items: [
      {
        prompt: 'Which anticoagulant is preferred for a routine complete blood count (CBC)?',
        options: ['Sodium citrate', 'EDTA', 'Sodium fluoride', 'Lithium heparin'],
        correctIndex: 1,
        rationale: 'EDTA (lavender top) chelates calcium and preserves cellular morphology and platelet counts best.',
      },
      {
        prompt: 'The normal adult reticulocyte count is approximately ___',
        options: ['0.5–1.5%', '3.0–5.0%', '5.0–10.0%', '10.0–15.0%'],
        correctIndex: 0,
        rationale: 'Reticulocytes normally represent 0.5–1.5% of circulating RBCs in healthy adults and reflect erythropoietic activity.',
      },
      {
        prompt: 'Auer rods are fused primary granules characteristic of which cell?',
        options: ['Lymphoblast', 'Myeloblast', 'Plasma cell', 'Megakaryocyte'],
        correctIndex: 1,
        rationale: 'Auer rods are needle-like azurophilic inclusions seen in myeloblasts and promyelocytes in acute myeloid leukemia (AML).',
      },
      {
        prompt: 'The Philadelphia chromosome t(9;22) is the cytogenetic hallmark of ___',
        options: ['Chronic myeloid leukemia', 'Hodgkin lymphoma', 'Multiple myeloma', 'Polycythemia vera'],
        correctIndex: 0,
        rationale: 'The BCR-ABL1 fusion oncogene on t(9;22)(q34;q11) characterizes chronic myeloid leukemia (CML).',
      },
      {
        prompt: 'What is the average lifespan of a normal circulating adult red blood cell?',
        options: ['30 days', '60 days', '120 days', '180 days'],
        correctIndex: 2,
        rationale: 'Mature erythrocytes circulate for approximately 120 days before extravascular removal by splenic macrophages.',
      },
      {
        prompt: 'Microcytic, hypochromic anemia with low serum ferritin is typical of ___',
        options: ['Iron deficiency anemia', 'Pernicious anemia', 'Aplastic anemia', 'Folate deficiency'],
        correctIndex: 0,
        rationale: 'Depleted iron stores impair heme synthesis, producing small (low MCV), pale (low MCHC) erythrocytes.',
      },
      {
        prompt: 'Deficiency of which vitamin causes pernicious (megaloblastic) anemia with neurologic symptoms?',
        options: ['Vitamin C', 'Vitamin K', 'Vitamin B12', 'Vitamin A'],
        correctIndex: 2,
        rationale: 'Vitamin B12 deficiency (often from lack of intrinsic factor) impairs DNA synthesis and myelin maintenance.',
      },
      {
        prompt: 'Prothrombin time (PT) evaluates which coagulation pathways?',
        options: ['Intrinsic and common', 'Extrinsic and common', 'Fibrinolysis only', 'Platelet aggregation'],
        correctIndex: 1,
        rationale: 'PT assesses Factor VII (extrinsic) along with Factors X, V, II, and fibrinogen (common pathway).',
      },
      {
        prompt: 'What is the standard blood-to-anticoagulant ratio for coagulation testing using 3.2% sodium citrate?',
        options: ['4:1', '9:1', '10:1', '1:9'],
        correctIndex: 1,
        rationale: 'Blue-top citrate tubes require a strict 9 parts whole blood to 1 part 3.2% trisodium citrate ratio.',
      },
      {
        prompt: 'Which supravital stain is routinely used to count reticulocytes and detect Heinz bodies?',
        options: ['Wright-Giemsa', 'New methylene blue', 'Prussian blue', 'Sudan Black B'],
        correctIndex: 1,
        rationale: 'New methylene blue precipitates residual ribosomal RNA in living reticulocytes into dark-blue reticular filaments.',
      },
      {
        prompt: 'Target cells (codocytes) are classically prominent in which conditions?',
        options: ['Thalassemia and Hemoglobin C disease', 'Hereditary spherocytosis', 'G6PD deficiency crisis', 'Megaloblastic anemia'],
        correctIndex: 0,
        rationale: 'Increased surface-area-to-volume ratio in thalassemias, Hb C, and obstructive liver disease produces target cells.',
      },
      {
        prompt: 'Which cytochemical stain differentiates acute myeloid leukemia from acute lymphoblastic leukemia by staining myeloperoxidase?',
        options: ['TRAP stain', 'Myeloperoxidase (MPO) stain', 'PAS stain', 'Leukocyte alkaline phosphatase (LAP)'],
        correctIndex: 1,
        rationale: 'MPO is strongly positive in myeloid blasts (primary granules) and negative in lymphoblasts.',
      },
      {
        prompt: 'In the automated CBC, an MCV of 112 fL indicates ___',
        options: ['Microcytosis', 'Normocytosis', 'Macrocytosis', 'Anisocytosis only'],
        correctIndex: 2,
        rationale: 'Normal adult MCV is 80–100 fL; values above 100 fL represent macrocytic red cells.',
      },
      {
        prompt: 'Which inherited bleeding disorder is caused by deficiency of Factor VIII?',
        options: ['Hemophilia A', 'Hemophilia B', 'Hemophilia C', 'Bernard-Soulier syndrome'],
        correctIndex: 0,
        rationale: 'Hemophilia A (classic hemophilia) is an X-linked deficiency of Factor VIII; Hemophilia B is Factor IX deficiency.',
      },
      {
        prompt: 'A high leukocyte alkaline phosphatase (LAP) score helps distinguish leukemoid reaction from ___',
        options: ['Bacterial sepsis', 'Chronic myeloid leukemia', 'Polycythemia vera', 'Third-trimester pregnancy'],
        correctIndex: 1,
        rationale: 'LAP is elevated in leukemoid reactions and polycythemia vera, whereas it is markedly decreased in CML.',
      },
    ],
  },
  {
    id: 'cm',
    name: 'Clinical Microscopy',
    shortName: 'Clin Micro',
    description: 'Urinalysis, renal casts, crystals, body fluids',
    boardWeight: '10% PRC Weight',
    items: [
      {
        prompt: 'What is the normal pH range of freshly voided random urine?',
        options: ['1.0–3.0', '4.5–8.0', '8.5–10.0', '9.0–12.0'],
        correctIndex: 1,
        rationale: 'Normal urine pH ranges from 4.5 to 8.0, averaging around 6.0 depending on diet and acid-base balance.',
      },
      {
        prompt: 'Red blood cell casts in urine sediment strongly indicate ___',
        options: ['Lower bladder infection', 'Glomerular bleeding / glomerulonephritis', 'Simple dehydration', 'Vaginal contamination'],
        correctIndex: 1,
        rationale: 'RBC casts form inside the renal tubules from blood entering across damaged glomeruli.',
      },
      {
        prompt: 'Which urine specimen is optimal for routine chemical and microscopic urinalysis?',
        options: ['Random specimen', 'First morning specimen', '24-hour timed collection', 'Postprandial specimen'],
        correctIndex: 1,
        rationale: 'First morning urine is concentrated, acidic, and preserves casts and formed elements overnight.',
      },
      {
        prompt: 'Bence Jones proteinuria is classically associated with ___',
        options: ['Multiple myeloma', 'Minimal change nephrotic syndrome', 'Acute cystitis', 'Diabetes insipidus'],
        correctIndex: 0,
        rationale: 'Bence Jones proteins are monoclonal free immunoglobulin light chains that precipitate at 40–60°C and redissolve near 100°C.',
      },
      {
        prompt: 'The urine reagent strip detects glucose specifically using which enzyme?',
        options: ['Glucose oxidase', 'Catalase', 'Urease', 'Lipase'],
        correctIndex: 0,
        rationale: 'Glucose oxidase oxidizes glucose to gluconic acid and H2O2, which peroxidase uses to oxidize a chromogen.',
      },
      {
        prompt: 'What is the normal reference range for random urine specific gravity?',
        options: ['1.003–1.030', '1.100–1.200', '0.900–1.000', '1.500–2.000'],
        correctIndex: 0,
        rationale: 'Random urine specific gravity normally spans 1.003 to 1.030; fixed 1.010 is isosthenuria.',
      },
      {
        prompt: 'Persistent yellow-brown foam when urine is shaken suggests the presence of ___',
        options: ['Protein', 'Bilirubin', 'Glucose', 'Ketones'],
        correctIndex: 1,
        rationale: 'Conjugated bilirubin lowers surface tension and creates persistent yellow foam, whereas high protein produces white foam.',
      },
      {
        prompt: 'What is the normal pH of human seminal fluid?',
        options: ['4.0–5.0', '7.2–8.0', '9.0–10.0', '2.0–3.0'],
        correctIndex: 1,
        rationale: 'Normal semen is slightly alkaline at pH 7.2–8.0 to protect spermatozoa in the acidic vaginal tract.',
      },
      {
        prompt: 'Which urine crystal appears as colorless "coffin-lid" prisms in alkaline urine?',
        options: ['Uric acid', 'Calcium oxalate dihydrate', 'Triple phosphate (struvite)', 'Cystine'],
        correctIndex: 2,
        rationale: 'Ammonium magnesium phosphate (triple phosphate) forms classic coffin-lid prisms in alkaline urine.',
      },
      {
        prompt: 'In CSF analysis, bacterial meningitis typically presents with ___',
        options: [
          'Neutrophilic pleocytosis, high protein, low glucose',
          'Lymphocytic pleocytosis, normal glucose',
          'Eosinophils and high glucose',
          'Acellular fluid with normal protein',
        ],
        correctIndex: 0,
        rationale: 'Bacteria consume CSF glucose and trigger acute neutrophilic inflammation with increased blood-brain barrier permeability.',
      },
      {
        prompt: 'Which urinary cast represents the end stage of cellular degeneration and indicates chronic renal failure?',
        options: ['Hyaline cast', 'Waxy cast', 'Granular cast', 'Fatty cast'],
        correctIndex: 1,
        rationale: 'Waxy casts have high refractive index, blunt ends, and cracks, signifying extreme urinary stasis and severe renal disease.',
      },
      {
        prompt: 'Glitter cells seen in hypotonic urine are actually ___',
        options: ['Renal tubular epithelial cells', 'Swollen neutrophils with Brownian movement', 'Yeast budding forms', 'Crenated red blood cells'],
        correctIndex: 1,
        rationale: 'Neutrophils in dilute urine swell and show sparkling cytoplasmic granules exhibiting Brownian motion.',
      },
      {
        prompt: 'Which reagent detects ketones (acetoacetate) on a standard urine dipstick?',
        options: ['Sodium nitroprusside', 'Ehrlich aldehyde', 'Diazo salt', 'Tetrabromophenol blue'],
        correctIndex: 0,
        rationale: 'Sodium nitroprusside reacts with acetoacetic acid in alkaline medium to form a purple color; it does not detect beta-hydroxybutyrate.',
      },
      {
        prompt: 'Maltese cross formation under polarized light in urine sediment is characteristic of ___',
        options: ['Oval fat bodies (cholesterol esters)', 'Uric acid crystals', 'Calcium oxalate monohydrate', 'Sulfonamide crystals'],
        correctIndex: 0,
        rationale: 'Anisotropic cholesterol droplets within oval fat bodies produce a characteristic Maltese cross under polarization.',
      },
      {
        prompt: 'In synovial fluid examination, monosodium urate (gout) crystals show ___ birefringence under compensated polarized light.',
        options: ['Weakly positive', 'Strongly negative', 'Non-birefringent', 'Maltese cross'],
        correctIndex: 1,
        rationale: 'Monosodium urate needles are yellow when parallel to the compensator axis (strongly negative birefringence), unlike CPPD.',
      },
    ],
  },
  {
    id: 'micro',
    name: 'Microbiology',
    shortName: 'Microbiology',
    description: 'Stains, selective media, bacteriology, virology',
    boardWeight: '20% PRC Weight',
    items: [
      {
        prompt: 'Gram-positive bacteria retain which primary stain color after decolorization?',
        options: ['Pink/red', 'Purple/violet', 'Green', 'Colorless'],
        correctIndex: 1,
        rationale: 'Their thick peptidoglycan cell wall traps the crystal violet–iodine complex during alcohol-acetone decolorization.',
      },
      {
        prompt: 'Which culture medium is selective for Neisseria gonorrhoeae?',
        options: ['MacConkey agar', 'Modified Thayer-Martin agar', 'Mannitol salt agar', 'XLD agar'],
        correctIndex: 1,
        rationale: 'Modified Thayer-Martin is chocolate agar supplemented with VCNT antibiotics (vancomycin, colistin, nystatin, trimethoprim).',
      },
      {
        prompt: 'Which rapid test differentiates Staphylococcus from Streptococcus species?',
        options: ['Oxidase', 'Catalase', 'Indole', 'Urease'],
        correctIndex: 1,
        rationale: 'Staphylococci are catalase-positive (bubbling with 3% H2O2), whereas streptococci are catalase-negative.',
      },
      {
        prompt: 'A positive tube or slide coagulase test identifies ___',
        options: ['Staphylococcus epidermidis', 'Staphylococcus aureus', 'Streptococcus pyogenes', 'Enterococcus faecalis'],
        correctIndex: 1,
        rationale: 'Coagulase production is the key virulence and diagnostic marker distinguishing S. aureus from coagulase-negative staphylococci.',
      },
      {
        prompt: 'Which stain is standard for identifying Mycobacterium tuberculosis in sputum?',
        options: ['Gram stain', 'Ziehl-Neelsen (acid-fast)', 'Giemsa stain', 'India ink'],
        correctIndex: 1,
        rationale: 'High mycolic acid content in mycobacterial cell walls resists acid-alcohol decolorization, retaining carbolfuchsin.',
      },
      {
        prompt: 'Which medium demonstrates Babes-Ernst metachromatic granules of Corynebacterium diphtheriae?',
        options: ['Löffler serum slant', 'EMB agar', 'Salmonella-Shigella agar', 'TCBS agar'],
        correctIndex: 0,
        rationale: 'Löffler serum medium promotes characteristic pleomorphism and metachromatic granules; cystine-tellurite yields black colonies.',
      },
      {
        prompt: 'Which Gram-negative rod is oxidase-positive, produces pyocyanin, and smells like grape/corn tortillas?',
        options: ['Escherichia coli', 'Pseudomonas aeruginosa', 'Klebsiella pneumoniae', 'Proteus mirabilis'],
        correctIndex: 1,
        rationale: 'P. aeruginosa is a non-fermenter that is oxidase-positive and produces blue-green pyocyanin and pyoverdin.',
      },
      {
        prompt: 'Painless "rice-water" stool is a classic clinical sign of infection with ___',
        options: ['Salmonella enterica ser. Typhi', 'Vibrio cholerae', 'Shigella dysenteriae', 'Campylobacter jejuni'],
        correctIndex: 1,
        rationale: 'Cholera toxin activates adenylate cyclase, driving massive secretory watery diarrhea.',
      },
      {
        prompt: 'On MacConkey agar, lactose-fermenting colonies such as E. coli appear ___',
        options: ['Colorless/translucent', 'Pink to red', 'Black with metallic sheen', 'Yellow-green'],
        correctIndex: 1,
        rationale: 'Acid production from lactose fermentation lowers agar pH and turns neutral red indicator pink.',
      },
      {
        prompt: 'Which test gives a "string of pearls" or positive optochin susceptibility for Streptococcus pneumoniae?',
        options: ['Optochin (P disk) sensitive & bile soluble', 'Bacitracin (A disk) sensitive', 'Positive PYR & hippurate hydrolysis', 'Salt tolerance (6.5% NaCl)'],
        correctIndex: 0,
        rationale: 'S. pneumoniae is alpha-hemolytic, optochin-susceptible, bile-soluble, and shows a positive Quellung reaction.',
      },
      {
        prompt: 'Which selective agar turns Vibrio cholerae colonies yellow due to sucrose fermentation?',
        options: ['TCBS agar', 'BAP', 'Sabouraud dextrose agar', 'CIN agar'],
        correctIndex: 0,
        rationale: 'Thiosulfate-citrate-bile salts-sucrose (TCBS) agar yields yellow colonies for V. cholerae and green for V. parahaemolyticus.',
      },
      {
        prompt: 'The germ tube test (Reynolds-Braude phenomenon) presumptively identifies ___',
        options: ['Cryptococcus neoformans', 'Candida albicans', 'Aspergillus fumigatus', 'Histoplasma capsulatum'],
        correctIndex: 1,
        rationale: 'C. albicans produces true germ tubes without constriction at the base within 2–3 hours in serum at 35–37°C.',
      },
      {
        prompt: 'Which organism exhibits swarming motility on non-selective blood agar and produces H2S on TSI?',
        options: ['Proteus mirabilis', 'Shigella sonnei', 'Serratia marcescens', 'Enterobacter cloacae'],
        correctIndex: 0,
        rationale: 'Proteus species swarm across blood agar plates and produce H2S and rapid urease positivity.',
      },
      {
        prompt: 'In the IMViC battery, Escherichia coli characteristically gives the profile ___',
        options: ['+ + – –', '– – + +', '+ – + –', '– + – +'],
        correctIndex: 0,
        rationale: 'E. coli is Indole (+), Methyl Red (+), Voges-Proskauer (–), and Citrate (–).',
      },
      {
        prompt: 'Which encapsulated yeast shows a wide clear halo on India ink preparation of CSF?',
        options: ['Candida tropicalis', 'Cryptococcus neoformans', 'Malassezia furfur', 'Blastomyces dermatitidis'],
        correctIndex: 1,
        rationale: 'C. neoformans possesses a thick polysaccharide capsule that excludes India ink particles.',
      },
    ],
  },
  {
    id: 'ibb',
    name: 'Immunology & Blood Banking',
    shortName: 'ISBB',
    description: 'Antibodies, ABO/Rh typing, transfusion medicine',
    boardWeight: '20% PRC Weight',
    items: [
      {
        prompt: 'Which blood type is the universal packed red blood cell (RBC) donor?',
        options: ['Type AB positive', 'Type O negative', 'Type A negative', 'Type B positive'],
        correctIndex: 1,
        rationale: 'Group O RBCs lack A and B antigens, and Rh-negative RBCs lack the D antigen.',
      },
      {
        prompt: 'Severe hemolytic disease of the fetus and newborn (HDFN) classically involves which maternal antibody?',
        options: ['Anti-A', 'Anti-D', 'Anti-Lea', 'Anti-I'],
        correctIndex: 1,
        rationale: 'An Rh-negative mother sensitized to D produces IgG anti-D capable of crossing the placenta and lysing Rh-positive fetal RBCs.',
      },
      {
        prompt: 'Which immunoglobulin is produced first during a primary immune response?',
        options: ['IgG', 'IgM', 'IgA', 'IgE'],
        correctIndex: 1,
        rationale: 'B cells initially secrete pentameric IgM before undergoing class-switch recombination to IgG.',
      },
      {
        prompt: 'Reverse (serum) ABO grouping detects ___',
        options: ['A and B antigens on patient RBCs', 'Anti-A and anti-B antibodies in patient serum', 'Rh D antigens', 'Cold autoagglutinins'],
        correctIndex: 1,
        rationale: 'Reverse typing tests patient serum/plasma against known reagent A1 and B red blood cells.',
      },
      {
        prompt: 'Rh immune globulin (RhIG) is administered prophylactically to ___',
        options: ['Rh-negative mothers at risk of D sensitization', 'Rh-positive mothers after delivery', 'Group O blood donors', 'All Rh-positive newborns'],
        correctIndex: 0,
        rationale: 'RhIG clears Rh-positive fetal cells in maternal circulation before the mother mounts an active anti-D immune response.',
      },
      {
        prompt: 'Packed red blood cells (PRBCs) are routinely stored at ___',
        options: ['–18°C', '1–6°C', '20–24°C', '37°C'],
        correctIndex: 1,
        rationale: 'Refrigerated storage at 1–6°C preserves RBC viability and limits bacterial proliferation.',
      },
      {
        prompt: 'Platelet concentrates are stored at ___',
        options: ['1–6°C', '20–24°C with continuous gentle agitation', '–18°C', '37°C without agitation'],
        correctIndex: 1,
        rationale: 'Room temperature (20–24°C) with gentle agitation maintains platelet function and prevents clumping for up to 5 days.',
      },
      {
        prompt: 'Which test detects IgG or complement bound to red blood cells in vivo?',
        options: ['Direct antiglobulin test (DAT)', 'Forward ABO typing', 'Indirect antiglobulin test (IAT)', 'Erythrocyte sedimentation rate'],
        correctIndex: 0,
        rationale: 'The Direct Coombs test (DAT) detects antibodies or C3 already attached to patient RBCs in vivo.',
      },
      {
        prompt: 'Individuals with the rare Bombay (Oh) phenotype lack the H gene and therefore produce ___',
        options: ['Anti-H, anti-A, and anti-B', 'Only anti-D', 'No ABO antibodies', 'Only anti-A1'],
        correctIndex: 0,
        rationale: 'Without H transferase (hh), neither A nor B antigens can be formed, so Bombay individuals make potent anti-H and require Oh donor blood.',
      },
      {
        prompt: 'Fresh frozen plasma (FFP) must be frozen within 8 hours of collection and stored at or below ___',
        options: ['1–6°C', '–18°C', '–5°C', '20–24°C'],
        correctIndex: 1,
        rationale: 'FFP is stored at ≤ –18°C for up to 1 year to preserve labile coagulation Factors V and VIII.',
      },
      {
        prompt: 'Which blood group antibody is notorious for exhibiting "dosage" and causing delayed hemolytic transfusion reactions?',
        options: ['Anti-Kidd (Jka/Jkb)', 'Anti-P1', 'Anti-I', 'Anti-Lewis'],
        correctIndex: 0,
        rationale: 'Kidd antibodies rapidly drop to undetectable titers in plasma and cause anamnestic delayed hemolytic transfusion reactions.',
      },
      {
        prompt: 'If a patient types as Group AB forward, what is expected in reverse typing?',
        options: ['No agglutination with A1 or B cells', 'Agglutination with both A1 and B cells', 'Agglutination with A1 cells only', 'Agglutination with B cells only'],
        correctIndex: 0,
        rationale: 'Group AB individuals have both A and B antigens and therefore neither anti-A nor anti-B in their serum.',
      },
      {
        prompt: 'Which immunoglobulin crosses the human placenta to confer passive immunity to the fetus?',
        options: ['IgM', 'IgG', 'IgA', 'IgE'],
        correctIndex: 1,
        rationale: 'IgG is actively transported across the placenta via neonatal Fc receptors (FcRn).',
      },
      {
        prompt: 'Cryoprecipitate is specifically rich in Fibrinogen, Factor VIII, vWF, and ___',
        options: ['Factor XIII', 'Factor II', 'Factor VII', 'Factor IX'],
        correctIndex: 0,
        rationale: 'Cryoprecipitate concentrates Fibrinogen, Factor VIII:C, von Willebrand factor, Factor XIII, and fibronectin.',
      },
      {
        prompt: 'In an emergency massive transfusion before compatibility testing is complete, which plasma type is universal?',
        options: ['Group O plasma', 'Group AB plasma', 'Group A plasma', 'Group B plasma'],
        correctIndex: 1,
        rationale: 'Group AB plasma lacks both anti-A and anti-B isoagglutinins, making it the universal plasma donor.',
      },
    ],
  },
  {
    id: 'histo',
    name: 'Histopathologic Techniques',
    shortName: 'Histopath',
    description: 'Fixation, processing, microtomy, staining',
    boardWeight: '10% PRC Weight',
    items: [
      {
        prompt: 'What is the most commonly used fixative in routine surgical histopathology?',
        options: ['Carnoy fluid', '10% neutral buffered formalin', 'Bouin solution', 'Absolute alcohol'],
        correctIndex: 1,
        rationale: '10% NBF penetrates well, preserves tissue morphology reliably, and avoids formalin pigment artifacts.',
      },
      {
        prompt: 'Hematoxylin acts as a basic dye to stain which cellular structure blue-purple?',
        options: ['Cytoplasm', 'Nuclei', 'Collagen fibers only', 'Neutral lipids'],
        correctIndex: 1,
        rationale: 'Oxidized hematoxylin (hematein) with an aluminum mordant binds negatively charged nuclear DNA/RNA.',
      },
      {
        prompt: 'Which reagent is the most common clearing (de-alcoholization) agent in routine processing?',
        options: ['Xylene', 'Paraffin wax', 'Formalin', 'Eosin Y'],
        correctIndex: 0,
        rationale: 'Xylene is miscible with both absolute alcohol and molten paraffin, making tissues translucent.',
      },
      {
        prompt: 'What is the correct sequence of routine paraffin tissue processing?',
        options: [
          'Fixation, clearing, dehydration, embedding',
          'Fixation, dehydration, clearing, infiltration, embedding',
          'Dehydration, fixation, embedding, clearing',
          'Clearing, fixation, dehydration, embedding',
        ],
        correctIndex: 1,
        rationale: 'Tissues must be fixed, dehydrated through graded alcohols, cleared, infiltrated with paraffin, and embedded.',
      },
      {
        prompt: 'Which instrument cuts thin ribboned paraffin tissue sections (typically 3–5 µm)?',
        options: ['Microtome', 'Centrifuge', 'Autoclave', 'Spectrophotometer'],
        correctIndex: 0,
        rationale: 'A rotary microtome advances the paraffin block by precise micrometer increments to cut uniform sections.',
      },
      {
        prompt: 'Eosin Y is a(n) ___ dye that stains cytoplasm and extracellular collagen pink-red.',
        options: ['Basic', 'Acidic', 'Neutral', 'Metachromatic'],
        correctIndex: 1,
        rationale: 'Eosin is an anionic (acidic) xanthene dye that binds positively charged cytoplasmic proteins.',
      },
      {
        prompt: 'The Periodic Acid-Schiff (PAS) stain specifically demonstrates ___',
        options: ['Glycogen, mucopolysaccharides, and fungal walls', 'Nuclei only', 'Elastic fibers', 'Hemosiderin iron'],
        correctIndex: 0,
        rationale: 'Periodic acid oxidizes 1,2-glycol groups to aldehydes, which react with Schiff reagent to stain magenta.',
      },
      {
        prompt: 'Frozen section (cryostat) preparation is primarily used for ___',
        options: ['Rapid intraoperative diagnosis during surgery', 'Long-term archive storage', 'Bone decalcification', 'Routine autopsy blocks'],
        correctIndex: 0,
        rationale: 'Frozen sections bypass lengthy processing and deliver microscopic diagnosis within minutes while the patient is in surgery.',
      },
      {
        prompt: 'What is the ideal tissue-to-fixative volume ratio for proper fixation?',
        options: ['1:2', '1:5', '1:10 to 1:20', '1:100 minimum'],
        correctIndex: 2,
        rationale: 'Fixative volume should be 10 to 20 times the volume of the tissue specimen to ensure complete penetration.',
      },
      {
        prompt: 'Which special stain uses Perl potassium ferrocyanide to demonstrate ferric iron (hemosiderin) as Prussian blue?',
        options: ['Masson trichrome', 'Prussian blue reaction', 'Congo red', 'Oil Red O'],
        correctIndex: 1,
        rationale: 'Perl Prussian blue reacts ferric ions with ferrocyanide in acid to yield an insoluble blue precipitate.',
      },
      {
        prompt: 'Amyloid deposits stained with Congo Red exhibit what characteristic under polarized light?',
        options: ['Bright red fluorescence', 'Apple-green birefringence', 'Maltese cross pattern', 'Black silver deposit'],
        correctIndex: 1,
        rationale: 'Beta-pleated sheet structure of amyloid causes classic apple-green birefringence with Congo Red.',
      },
      {
        prompt: 'Which clearing agent is preferred for delicate brain tissue or embryos because it causes minimal hardening?',
        options: ['Chloroform or cedarwood oil', 'Pure acetone', 'Glacial acetic acid', 'Hydrochloric acid'],
        correctIndex: 0,
        rationale: 'Cedarwood oil and chloroform are gentler on dense or delicate tissues than xylene, avoiding brittleness.',
      },
      {
        prompt: 'In Papanicolaou (Pap) cytology staining, which nuclear stain is used?',
        options: ['Harris hematoxylin', 'Bismarck brown', 'Orange G', 'EA-50'],
        correctIndex: 0,
        rationale: 'Harris hematoxylin stains nuclei blue-black, while OG-6 and EA-50/EA-36 stain cytoplasm.',
      },
      {
        prompt: 'To demonstrate neutral lipids/fats (such as Oil Red O), tissues must NOT undergo ___',
        options: ['Frozen sectioning', 'Alcohol dehydration and xylene clearing', 'Formalin fixation', 'Coverslipping with aqueous mountant'],
        correctIndex: 1,
        rationale: 'Organic solvents (alcohol and xylene) dissolve tissue lipids, requiring frozen sections and aqueous mounting.',
      },
      {
        prompt: 'Under Philippine law (RA 5527 / DOH guidelines), who is legally responsible for signing out final histopathologic diagnoses?',
        options: ['Senior Histotechnologist', 'Licensed Pathologist', 'Chief Medical Technologist', 'Hospital Director'],
        correctIndex: 1,
        rationale: 'Histotechnologists prepare, stain, and screen specimens, while a licensed pathologist issues the diagnostic interpretation.',
      },
    ],
  },
  {
    id: 'para',
    name: 'Parasitology',
    shortName: 'Parasitology',
    description: 'Protozoa, helminths, vectors, Philippine endemics',
    boardWeight: '10% PRC Weight',
    items: [
      {
        prompt: 'Which Plasmodium species causes the most severe and potentially fatal cerebral malaria?',
        options: ['Plasmodium vivax', 'Plasmodium malariae', 'Plasmodium falciparum', 'Plasmodium ovale'],
        correctIndex: 2,
        rationale: 'P. falciparum invades RBCs of all ages, causes high parasitemia, and cytoadheres in cerebral capillaries.',
      },
      {
        prompt: 'The intermediate snail host of Schistosoma japonicum in the Philippines is ___',
        options: ['Oncomelania hupensis quadrasi', 'Biomphalaria glabrata', 'Bulinus truncatus', 'Lymnaea auricularia'],
        correctIndex: 0,
        rationale: 'O. h. quadrasi is the amphibious snail host endemic in Leyte, Samar, Mindanao, and parts of Luzon.',
      },
      {
        prompt: 'Which nematode egg has a thick, bumpy (mammillated) albuminous outer coat?',
        options: ['Trichuris trichiura', 'Fertilized Ascaris lumbricoides', 'Enterobius vermicularis', 'Taenia saginata'],
        correctIndex: 1,
        rationale: 'Fertilized Ascaris eggs are broadly oval with a golden-brown mammillated outer shell.',
      },
      {
        prompt: 'Motile trophozoites containing ingested red blood cells are diagnostic of ___',
        options: ['Giardia lamblia', 'Entamoeba histolytica', 'Entamoeba coli', 'Balantidium coli'],
        correctIndex: 1,
        rationale: 'Erythrophagocytosis differentiates invasive Entamoeba histolytica from non-pathogenic E. dispar/E. coli.',
      },
      {
        prompt: 'Enterobius vermicularis (pinworm) eggs are best recovered using ___',
        options: ['Perianal cellophane tape swab', 'Thick blood smear', 'Sputum concentration', 'Urine culture'],
        correctIndex: 0,
        rationale: 'Gravid female pinworms migrate onto perianal skin at night to deposit D-shaped eggs.',
      },
      {
        prompt: 'The biological vector of human malaria (Plasmodium spp.) is the ___',
        options: ['Female Aedes aegypti mosquito', 'Female Anopheles mosquito', 'Tsetse fly', 'Phlebotomine sandfly'],
        correctIndex: 1,
        rationale: 'Female Anopheles mosquitoes (e.g., Anopheles minimus flavirostris in the Philippines) transmit Plasmodium sporozoites.',
      },
      {
        prompt: 'A pear-shaped flagellate trophozoite with two nuclei and a "falling-leaf" motility is ___',
        options: ['Giardia lamblia (duodenalis)', 'Trichomonas vaginalis', 'Entamoeba coli', 'Chilomastix mesnili'],
        correctIndex: 0,
        rationale: 'Giardia trophozoites have two nuclei, median bodies, and a ventral sucking disk giving a classic face-like appearance.',
      },
      {
        prompt: 'Taenia saginata infection in humans is acquired by ingesting ___',
        options: ['Undercooked pork', 'Undercooked beef', 'Raw freshwater fish', 'Watercress'],
        correctIndex: 1,
        rationale: 'T. saginata (beef tapeworm) is transmitted via Cysticercus bovis in undercooked beef.',
      },
      {
        prompt: 'Barrel-shaped eggs with bipolar mucoid plugs are characteristic of ___',
        options: ['Trichuris trichiura (whipworm)', 'Hookworm', 'Strongyloides stercoralis', 'Hymenolepis nana'],
        correctIndex: 0,
        rationale: 'Trichuris trichiura eggs look like golden-brown footballs/barrels with clear polar plugs at both ends.',
      },
      {
        prompt: 'Capillaria philippinensis, endemic in Northern Luzon and Mindanao, is acquired by eating ___',
        options: ['Raw or poorly cooked small freshwater fish', 'Raw crab', 'Undercooked pork', 'Unwashed lettuce'],
        correctIndex: 0,
        rationale: 'Eating raw freshwater fish (e.g., bagsit/ipon) introduces infective larvae causing severe protein-losing enteropathy.',
      },
      {
        prompt: 'Paragonimus westermani (oriental lung fluke) uses which second intermediate host?',
        options: ['Freshwater crabs or crayfish', 'Freshwater snails only', 'Aquatic plants', 'Blackflies'],
        correctIndex: 0,
        rationale: 'Humans acquire paragonimiasis by eating raw or pickled freshwater crabs containing metacercariae.',
      },
      {
        prompt: 'Which filarial nematode causes lymphatic filariasis in the Philippines with nocturnal periodicity and a sheath?',
        options: ['Wuchereria bancrofti', 'Onchocerca volvulus', 'Loa loa', 'Mansonella ozzardi'],
        correctIndex: 0,
        rationale: 'W. bancrofti microfilariae show nocturnal periodicity (10 PM–2 AM), have a sheath, and nuclei do not extend to the tail tip.',
      },
      {
        prompt: 'What is the infective stage of hookworms (Ancylostoma / Necator) to humans?',
        options: ['Embryonated egg', 'Rhabditiform larva', 'Filariform (L3) larva', 'Cysticercoid'],
        correctIndex: 2,
        rationale: 'Filariform L3 larvae penetrate intact skin (usually bare feet) to initiate infection.',
      },
      {
        prompt: 'The diagnostic stage usually recovered in stool for Strongyloides stercoralis is the ___',
        options: ['Fertilized egg', 'Rhabditiform larva', 'Adult female worm', 'Unembryonated egg'],
        correctIndex: 1,
        rationale: 'Unlike hookworms, Strongyloides eggs hatch in the intestinal mucosa, so rhabditiform larvae appear in fresh stool.',
      },
      {
        prompt: 'Multiple ring forms (accole/applique forms) and banana/crescent-shaped gametocytes in a blood smear indicate ___',
        options: ['Plasmodium vivax', 'Plasmodium falciparum', 'Babesia microti', 'Trypanosoma cruzi'],
        correctIndex: 1,
        rationale: 'Banana-shaped gametocytes and delicate ring forms with double chromatin dots are diagnostic for P. falciparum.',
      },
    ],
  },
  {
    id: 'law',
    name: 'Laws, QC & Lab Management',
    shortName: 'Laws & QC',
    description: 'RA 5527, RA 7719, Westgard rules, biosafety',
    boardWeight: '10% PRC Weight',
    items: [
      {
        prompt: 'Republic Act No. 5527 is officially known as the ___',
        options: [
          'Philippine Medical Technology Act of 1969',
          'National Blood Services Act of 1994',
          'Clinical Laboratory Act',
          'Philippine AIDS Prevention and Control Act',
        ],
        correctIndex: 0,
        rationale: 'RA 5527 (enacted June 21, 1969) regulates the education, licensure, and practice of Medical Technology in the Philippines.',
      },
      {
        prompt: 'Which government body administers the board exam and issues the RMT professional license?',
        options: ['Department of Health (DOH)', 'Professional Regulation Commission (PRC)', 'CHED', 'PhilHealth'],
        correctIndex: 1,
        rationale: 'The PRC, through the Board of Medical Technology, conducts the licensure exam and issues certificates of registration.',
      },
      {
        prompt: 'On a Levey-Jennings chart, the Westgard 1-3s rule is violated when ___',
        options: [
          'A single control observation exceeds ±3 SD',
          'Two consecutive controls exceed ±2 SD',
          'Four consecutive controls fall on one side of +1 SD',
          'Ten consecutive controls fall on one side of the mean',
        ],
        correctIndex: 0,
        rationale: '1-3s is a rejection rule indicating random error when one control point falls outside the ±3 SD limit.',
      },
      {
        prompt: 'Under the Philippine DOH healthcare waste color code, infectious and pathological waste goes in a ___ bag.',
        options: ['Black', 'Green', 'Yellow', 'Orange'],
        correctIndex: 2,
        rationale: 'Yellow bags are designated for infectious and pathological waste; black is non-infectious dry, green is biodegradable.',
      },
      {
        prompt: 'Used phlebotomy needles and lancets must be discarded immediately into a ___',
        options: [
          'Puncture-resistant sharps container',
          'Regular black waste bin',
          'Yellow infectious plastic bag',
          'Two-handed recapping station',
        ],
        correctIndex: 0,
        rationale: 'Never recap or bend needles; discard directly into an approved puncture-resistant, leak-proof sharps container.',
      },
      {
        prompt: 'In Westgard multi-rule quality control, the 1-2s rule is used as a ___',
        options: [
          'Warning rule that triggers inspection of other rules',
          'Mandatory rejection rule for systematic error',
          'Calibration factor adjustment',
          'Reference interval recalculation',
        ],
        correctIndex: 0,
        rationale: 'A 1-2s violation warns the technologist to evaluate 1-3s, 2-2s, R-4s, 4-1s, and 10x before rejecting the run.',
      },
      {
        prompt: 'Analytical accuracy refers to ___',
        options: [
          'Reproducibility of repeated measurements',
          'Closeness of a measured value to the true value',
          'Analytical sensitivity only',
          'Absence of interfering lipemia',
        ],
        correctIndex: 1,
        rationale: 'Accuracy is closeness to the true/reference value, whereas precision is agreement among replicate measurements.',
      },
      {
        prompt: 'Standard precautions require laboratory staff to treat ___ as potentially infectious.',
        options: [
          'Only samples from known HIV/HBV patients',
          'All human blood and body fluids regardless of diagnosis',
          'Only ICU specimens',
          'Only microbiology cultures',
        ],
        correctIndex: 1,
        rationale: 'Standard precautions apply uniformly to all patients and all blood/body fluid specimens.',
      },
      {
        prompt: 'Republic Act No. 7719 is known as the ___',
        options: [
          'National Blood Services Act of 1994',
          'Comprehensive Dangerous Drugs Act',
          'Philippine HIV and AIDS Policy Act',
          'Clinical Laboratory Act of 1966',
        ],
        correctIndex: 0,
        rationale: 'RA 7719 promotes voluntary blood donation and regulates blood service facilities in the Philippines (replacing RA 1517).',
      },
      {
        prompt: 'Under RA 5527, what is the minimum passing general weighted average in the Medical Technology Board Exam?',
        options: ['70% with no subject below 50%', '75% with no grade below 50% in any major subject', '80% overall', '65% with passing practicals'],
        correctIndex: 1,
        rationale: 'To pass, a candidate must achieve a general average of at least 75% with no rating below 50% in any major subject.',
      },
      {
        prompt: 'Which Westgard rules specifically detect systematic error (shift or trend)?',
        options: ['2-2s, 4-1s, and 10x', '1-3s and R-4s', 'R-4s only', '1-2s only'],
        correctIndex: 0,
        rationale: '2-2s, 4-1s, and 10x indicate persistent bias/systematic error; 1-3s and R-4s detect random error.',
      },
      {
        prompt: 'Republic Act No. 4688 regulates the operation and licensing of ___ in the Philippines.',
        options: ['Clinical laboratories', 'Pharmacies', 'Blood banks only', 'Medical schools'],
        correctIndex: 0,
        rationale: 'RA 4688 (Clinical Laboratory Act of 1966) mandates DOH licensing and regulation of clinical laboratories.',
      },
      {
        prompt: 'In an NFPA 704 hazard diamond, the blue quadrant indicates ___',
        options: ['Flammability hazard', 'Health hazard', 'Reactivity/instability', 'Special hazard'],
        correctIndex: 1,
        rationale: 'Blue = Health, Red = Flammability, Yellow = Instability/Reactivity, White = Special hazards (e.g., OX, W).',
      },
      {
        prompt: 'Which biosafety cabinet (BSC) recirculates ~70% of HEPA-filtered air and is standard for most clinical microbiology labs?',
        options: ['Class I', 'Class II Type A2', 'Class III glove box', 'Horizontal laminar flow hood'],
        correctIndex: 1,
        rationale: 'Class II Type A2 BSC protects personnel, product, and environment via HEPA filtration and laminar airflow.',
      },
      {
        prompt: 'Under RA 11166 (Philippine HIV and AIDS Policy Act), releasing an HIV test result without consent violates ___',
        options: [
          'Strict confidentiality provisions',
          'Chain-of-custody drug testing',
          'Quality assurance documentation',
          'Hazardous waste protocols',
        ],
        correctIndex: 0,
        rationale: 'RA 11166 mandates strict confidentiality of HIV status and written informed consent prior to testing.',
      },
    ],
  },
];

export const SUBJECTS: SubjectInfo[] = RAW_SUBJECTS.map((sub) => ({
  id: sub.id,
  name: sub.name,
  shortName: sub.shortName,
  description: sub.description,
  boardWeight: sub.boardWeight,
  questions: sub.items.map((item, idx) => ({
    id: `${sub.id}-${idx + 1}`,
    subjectId: sub.id,
    subjectName: sub.name,
    prompt: item.prompt,
    options: item.options,
    correctIndex: item.correctIndex,
    rationale: item.rationale,
  })),
}));

export const ALL_QUESTIONS: Question[] = SUBJECTS.flatMap((s) => s.questions);

export const SUBJECT_MAP: Record<SubjectId, SubjectInfo> = SUBJECTS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SubjectId, SubjectInfo>,
);
