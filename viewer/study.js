import { library } from "./systems.js";
const chapters = {
  Heart: "19-1-heart-anatomy",
  Arteries: "20-1-structure-and-function-of-blood-vessels",
  Veins: "20-1-structure-and-function-of-blood-vessels",
  Lymphatic: "21-1-anatomy-of-the-lymphatic-and-immune-systems",
  Digestive: "23-1-overview-of-the-digestive-system",
  Respiratory: "22-1-organs-and-structures-of-the-respiratory-system",
  Urinary: "25-3-gross-anatomy-of-the-kidney",
  Endocrine: "17-1-an-overview-of-the-endocrine-system",
  Nerves: "13-2-the-central-nervous-system",
  Neural: "13-2-the-central-nervous-system",
  Senses: "14-1-sensory-perception",
  Skin: "5-1-layers-of-the-skin",
  Joints: "9-4-synovial-joints",
  Ligaments: "9-4-synovial-joints",
};
export function reference(a) {
  if (a.source==="OA3D") return "https://github.com/MervinR07/open-anatomy-3d";
  if (a.system === "Female")
    return "https://training.seer.cancer.gov/anatomy/reproductive/female/";
  if (a.system === "Male")
    return "https://openstax.org/books/anatomy-and-physiology/pages/27-1-anatomy-and-physiology-of-the-male-reproductive-system";
  if (a.system === "Hepatic")
    return "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder";
  return (
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/" +
    (chapters[a.system] || "4-3-connective-tissue-supports-and-protects")
  );
}
const notes = {
  "Accessory nucleus of oculomotor nerve": "Parasympathetic neurons send fibers with cranial nerve III to the ciliary ganglion. These pathways help constrict the pupil and focus on nearby objects.",
  "Nucleus of oculomotor nerve": "Motor neurons supply the medial, superior and inferior rectus muscles, inferior oblique and the muscle that lifts the upper eyelid.",
  "Nucleus of abducens nerve": "Motor neurons supply the lateral rectus, which turns the eye outward. Other neurons here help coordinate horizontal gaze.",
  "Nucleus of trochlear nerve": "Its fibers cross in the midbrain and supply the superior oblique of the opposite eye. This muscle helps direct the inward-turned eye downward.",
  "Medial patellar retinaculum": "A sheet of connective tissue along the inner side of the kneecap. It helps resist outward movement of the patella as the knee bends and straightens.",
  "Lateral patellar retinaculum": "A sheet of connective tissue along the outer side of the kneecap. It helps guide the patella and limits excessive inward movement.",
  "Right atrium":
    "Receives blood from the venae cavae and coronary sinus. Blood passes through the tricuspid valve into the right ventricle.",
  "Left atrium":
    "Receives oxygenated blood from the pulmonary veins and sends it through the mitral valve into the left ventricle.",
  "Right ventricle":
    "Pumps blood through the pulmonary valve into the pulmonary trunk and on to the lungs.",
  "Left ventricle":
    "Its thick muscular wall generates the pressure needed to eject blood through the aortic valve into systemic circulation.",
  Spleen:
    "Filters blood, removes aging red blood cells and supports immune responses to blood-borne antigens. Find it beside the stomach beneath the left diaphragm.",
  "Thyroid gland":
    "The two lobes flank the upper trachea. Thyroid hormones help regulate metabolism and development. Other cells release calcitonin.",
  "Adrenal gland":
    "The cortex produces steroid hormones including cortisol and aldosterone. The medulla releases epinephrine and norepinephrine.",
  "Anterior pituitary":
    "Glandular tissue releases hormones that regulate growth, lactation and the activity of the thyroid, adrenal cortex and gonads.",
  "Posterior pituitary":
    "Stores and releases oxytocin and antidiuretic hormone made in the hypothalamus.",
  Hypothalamus:
    "Links neural signals to endocrine responses through the pituitary and helps regulate temperature, hunger and water balance.",
  "Pineal gland":
    "Produces melatonin in a daily rhythm influenced by light and darkness.",
  Kidney:
    "Microscopic nephrons filter blood plasma, recover needed water and solutes and secrete selected substances. Urine drains toward the renal pelvis.",
  "Renal pelvis":
    "This collecting space receives urine from the major calyces and narrows into the ureter.",
  Ureter:
    "Smooth muscle in the wall propels urine from the renal pelvis to the urinary bladder by peristalsis.",
  "Urinary bladder":
    "A stretchable muscular reservoir for urine. The detrusor contracts during emptying while the outlet relaxes.",
  Urethra:
    "Carries urine from the bladder to the exterior. In this male model it passes through the prostate and also carries semen during ejaculation.",
  Testis:
    "Seminiferous tubules produce sperm. Interstitial Leydig cells produce testosterone.",
  Epididymis:
    "A tightly coiled duct along the testis where sperm mature and are stored before entering the vas deferens.",
  "Vas deferens":
    "A muscular duct that transports sperm from the epididymis toward the ejaculatory duct.",
  "Seminal vesicle":
    "Adds a fructose-rich secretion to semen. Its duct joins the vas deferens to form the ejaculatory duct.",
  Prostate:
    "Surrounds the proximal urethra below the bladder and adds fluid and enzymes to semen.",
  "Ejaculatory duct":
    "Traverses the prostate and delivers contents of the vas deferens and seminal vesicle to the prostatic urethra.",
  "Glans penis":
    "The sensitive distal expansion of the corpus spongiosum surrounds the external urethral opening.",
  "Corpus cavernosum of penis":
    "The paired corpora cavernosa fill with blood and provide most of the rigidity during erection.",
  "Corpus spongiosum of penis":
    "Erectile tissue surrounding the spongy urethra. It expands distally into the glans.",
  Nasopharynx:
    "The air passage behind the nasal cavity lies above the soft palate. The auditory tubes open into its lateral walls.",
  "Mucosa of nasal cavity":
    "The nasal lining helps warm, humidify and filter inhaled air. A specialized region participates in smell.",
  Oropharynx:
    "A shared route for food and air behind the mouth, between the soft palate and the lower pharynx.",
  Laryngopharynx:
    "The lower pharynx leads forward to the larynx and continues inferiorly into the esophagus.",
  Epiglottis:
    "Elastic cartilage at the laryngeal inlet. Its movement during swallowing contributes to airway protection.",
  Trachea:
    "Cartilage supports this airway from the larynx to the main bronchi. Cilia move trapped debris toward the throat.",
  "Right main bronchus":
    "Carries air to the right lung. It is usually wider, shorter and more vertical than the left main bronchus.",
  "Left main bronchus":
    "Passes beneath the aortic arch toward the left lung, where it divides into superior and inferior lobar branches.",
  "Intermediate bronchus":
    "The continuation of the right main bronchus beyond the upper lobe branch supplies the middle and lower lobes.",
  Pleura:
    "The visceral layer covers the lungs and the parietal layer lines the thoracic cavity. A thin film of fluid reduces friction as the lungs expand.",
  Uvula:
    "The midline projection of the soft palate contributes to closure of the nasopharynx during swallowing.",
  "Soft palate":
    "The muscular back of the palate elevates during swallowing to help separate the oral and nasal passages.",
  "Gingiva (gums)":
    "Forms a protective seal around the necks of the teeth and covers the tooth-bearing bone.",
  Tongue:
    "Skeletal muscles change its shape and position to manipulate food, begin swallowing and articulate speech. Taste receptors are present on its surface.",
  Esophagus:
    "Propels swallowed material through the diaphragm to the stomach by coordinated waves of muscular contraction.",
  Stomach:
    "Stores and churns food. Acid and enzymes begin substantial protein digestion before contents pass into the duodenum.",
  "Mucosa of stomach":
    "Gastric glands produce acid, enzymes and intrinsic factor. Mucus and bicarbonate help protect the lining.",
  Duodenum:
    "The first part of the small intestine receives stomach contents, bile and pancreatic secretions. Bicarbonate helps neutralize acid.",
  Jejunum:
    "The middle region of the small intestine absorbs much of the carbohydrate, protein and lipid digestion products.",
  Ileum:
    "The distal small intestine joins the cecum. Its terminal region is important for uptake of bile salts and vitamin B12 bound to intrinsic factor.",
  Cecum:
    "A pouch at the beginning of the large intestine, below the ileal opening. The appendix arises from it.",
  "Vermiform appendix":
    "A narrow blind-ended tube arising from the cecum. Its wall contains abundant lymphoid tissue.",
  "Ascending colon":
    "Carries contents up the right side of the abdomen toward the liver while absorbing water and electrolytes.",
  "Transverse colon":
    "Crosses from the right colic flexure toward the spleen. It absorbs fluid and transports contents to the descending colon.",
  "Descending colon":
    "Carries contents down the left abdomen toward the sigmoid colon. The model includes part of the transition into the pelvis.",
  "Sigmoid colon":
    "The mobile curved segment between the descending colon and rectum helps store and propel fecal material.",
  Rectum:
    "The distal large intestine stores feces before defecation. Stretch of its wall helps initiate the defecation reflex.",
  Liver:
    "Receives blood from the portal vein and hepatic artery. It processes nutrients, makes plasma proteins and produces bile.",
  Gallbladder:
    "Stores and concentrates bile between meals and contracts to deliver it into the biliary ducts.",
  "Bile duct":
    "Carries bile toward the duodenum, where bile salts help disperse dietary fat.",
  Pancreas:
    "Exocrine tissue supplies digestive enzymes and bicarbonate to the duodenum. Endocrine islets secrete hormones including insulin and glucagon.",
  "Greater omentum":
    "A fatty peritoneal fold that hangs from the greater curvature of the stomach over the intestines.",
  "Lesser omentum":
    "Connects the liver to the lesser curvature of the stomach and proximal duodenum. Its free edge encloses the portal triad.",
  Mesocolon:
    "A fold of peritoneum that attaches parts of the colon to the posterior abdominal wall and conveys vessels, nerves and lymphatics.",
  "Meso-appendix":
    "A peritoneal fold carrying the blood supply of the appendix.",
  "Anterior cruciate ligament":
    "Runs from the anterior intercondylar area of the tibia to the lateral femoral condyle. It limits forward translation of the tibia and helps control rotation.",
  "Posterior cruciate ligament":
    "Runs from the posterior intercondylar area of the tibia to the medial femoral condyle. It limits backward translation of the tibia.",
  "Fibular collateral ligament":
    "Spans the lateral femoral epicondyle and fibular head. It resists varus stress, which opens the outer side of the knee.",
  "Anterior talofibular ligament":
    "Connects the lateral malleolus to the talus. It limits forward translation of the talus and helps resist inversion, especially in plantar flexion.",
  "Calcaneofibular ligament":
    "Runs from the lateral malleolus to the calcaneus and helps restrain inversion at the ankle and subtalar joints.",
  "Medial meniscus":
    "A crescent of fibrocartilage that distributes load across the medial knee. Its capsular attachments make it less mobile than the lateral meniscus.",
  "Lateral meniscus":
    "Distributes load in the lateral knee and improves the fit between femur and tibia. It moves with the joint during flexion.",
  "Glenoid labrum":
    "A rim of fibrocartilage that deepens the shoulder socket.",
  "Acetabular labrum":
    "Forms a rim around the hip socket, increasing coverage of the femoral head and helping maintain the joint fluid seal.",
  "Triradiate cartilage site":
    "Marks the developmental junction of the ilium, ischium and pubis. The growth cartilage normally fuses as the skeleton matures.",
  "Infrapatellar fat pad":
    "A deformable cushion behind the patellar ligament. It occupies space within the capsule but outside the synovial cavity.",
  "Anterior longitudinal ligament":
    "Runs along the front of vertebral bodies and discs, helping limit excessive spinal extension.",
  "Posterior longitudinal ligament":
    "Runs inside the spinal canal along the backs of the vertebral bodies. It helps limit excessive flexion.",
  "Ligamenta flava":
    "Elastic bands between adjacent vertebral laminae stretch during flexion and recoil as the spine straightens.",
  "Inguinal ligament":
    "The folded lower border of the external oblique aponeurosis spans the anterior superior iliac spine and pubic tubercle.",
  "Flexor retinaculum of wrist":
    "Spans the carpal arch to roof the carpal tunnel and keeps flexor tendons close to the wrist.",
  "Fascia lata":
    "The deep fascia of the thigh surrounds muscle compartments and thickens laterally to form the iliotibial tract.",

  "Fundus of uterus":
    "The rounded upper part of the uterus above the openings of the uterine tubes.",
  "Body of uterus":
    "The muscular main portion of the uterus surrounds a cavity lined by endometrium. Its smooth muscle contracts during childbirth.",
  "Uterine horns":
    "Upper lateral corners of the uterus where the uterine tubes enter.",
  "Uterine tube openings":
    "Allow passage between the uterine tubes and the uterine cavity.",
  "Lower uterine segment":
    "The part of the uterus just above the cervix. Its thickness can change during pregnancy.",
  Cervix:
    "The lower neck of the uterus opens into the vagina. Cervical mucus changes during the menstrual cycle.",
  "Internal cervical os":
    "Opening between the uterine cavity and cervical canal.",
  "External cervical os": "Opening of the cervical canal into the vagina.",
  Vagina:
    "A flexible muscular canal extending from the cervix to the vestibule. It provides a route for menstrual flow and forms part of the birth canal.",
  "Cervicovaginal junction":
    "The vagina attaches around the projecting cervix, creating recesses called fornices.",
  "Isthmus of uterine tubes":
    "The narrow muscular part of each tube next to the uterus transports contents toward the uterine cavity.",
  "Ampulla of uterine tubes":
    "The wider portion of the tube is the usual site of fertilization.",
  "Infundibulum of uterine tubes":
    "The funnel-shaped end near each ovary opens into the peritoneal cavity.",
  "Fimbriae of uterine tubes":
    "Fingerlike processes help direct an ovulated oocyte toward the opening of the tube.",
  Ovary:
    "Contains follicles in which oocytes mature and produces hormones including estrogens and progesterone.",
  "Broad ligament of uterus":
    "A double layer of peritoneum extending from the uterus to the pelvic walls.",
  Mesosalpinx:
    "The part of the broad ligament associated with the uterine tube.",
  Mesovarium:
    "A short fold that attaches the ovary to the broad ligament at its hilum.",
  "Ovarian ligaments":
    "Fibromuscular bands connecting the ovaries to the uterus below the uterine tubes.",
  "Suspensory ligaments of ovaries":
    "Peritoneal folds carrying ovarian vessels, lymphatics and nerves between the ovaries and lateral pelvic walls.",
  "Round ligaments of uterus":
    "Run from the uterus through the inguinal canals toward the labia majora. They help maintain forward uterine tilt.",
  "Cardinal ligaments":
    "Bands of pelvic connective tissue supporting the cervix and upper vagina laterally.",
  "Uterosacral ligaments":
    "Connect the cervix and upper vagina to the posterior pelvis and help support the vaginal apex.",
  "Uterine arteries":
    "Usually arise from the internal iliac arteries. Near the cervix each crosses above the ureter.",
  "Uterine veins":
    "Drain blood from the uterine venous plexus toward the internal iliac veins.",
  Retina:
    "A light-sensitive neural layer. Rods and cones initiate signals that retinal circuits relay toward the optic nerve.",
  Cornea:
    "The transparent front surface of the eye protects deeper tissues and provides most of the eye’s refractive power.",
  Iris: "Its smooth muscles alter pupil diameter to regulate the amount of light entering the eye.",
  Lens: "A transparent structure that changes shape to focus light from different distances onto the retina.",
  Sclera:
    "The tough outer coat preserves globe shape and provides attachment for extraocular muscles.",
  "Zonular fibres":
    "Suspend the lens and transmit changes in ciliary muscle tension during focusing.",
  "Vitreous body":
    "A clear gel between the lens and retina that fills most of the eyeball.",
  "Anterior chamber of eyeball":
    "The space between the cornea and iris contains aqueous humor.",
  "Anterior segment of eyeball":
    "Includes optical structures at the front of the eye, including the cornea, iris and lens.",
  "Posterior segment of eyeball":
    "The region behind the lens includes the vitreous body and retina.",
  "Lacrimal gland":
    "Produces the watery component of tears, helping lubricate and protect the eye.",
  "Lacrimal sac":
    "Receives tears from the canaliculi and drains them into the nasolacrimal duct.",
  "Nasolacrimal duct":
    "Conveys tears from the lacrimal sac into the inferior nasal meatus.",
  "Suspensory ligament of eyeball":
    "Supports the globe from below as part of the orbital fascial apparatus.",
  "Tympanic membrane":
    "Vibrates in response to sound pressure and transmits motion to the malleus.",
  "Auditory tube":
    "Connects the middle ear to the nasopharynx and helps equalize air pressure across the eardrum.",
  "Vestibule and semicircular canals":
    "The vestibule houses the utricle and saccule, which sense head tilt and linear acceleration. The canals contain ducts that detect rotation. This CT-based model shows fluid spaces. Isolate to see them inside the temporal bone.",
  Cochlea:
    "This spiral chamber contains the hearing apparatus. Hair cells convert vibration into neural signals. This CT-based model shows the fluid space. Isolate to see it inside the temporal bone.",
  Hippocampus:
    "Supports formation of new declarative memories and spatial navigation.",
  "Amygdaloid body":
    "Helps assign emotional significance to sensory information and supports emotional learning.",
  Thalamus:
    "Relays and integrates many sensory and motor signals reaching the cerebral cortex.",
  "Lateral geniculate body":
    "Relays visual information from the retina toward the primary visual cortex.",
  "Medial geniculate body":
    "Relays auditory information toward the auditory cortex.",
  "Superior colliculus": "Helps orient the eyes and head toward stimuli.",
  "Inferior colliculus":
    "A midbrain center that integrates auditory signals and relays them toward the thalamus.",
  "Mammillary body":
    "A hypothalamic structure in a memory circuit linking the hippocampal formation and anterior thalamus.",
  "Red nucleus":
    "A midbrain motor center with connections to the cerebellum and other motor pathways.",
  Olive:
    "The surface prominence overlies the inferior olivary nucleus, which supplies climbing fibers to the cerebellum.",
  "Pyramid of medulla oblongata":
    "Carries descending corticospinal fibers involved in voluntary movement.",
  "Falx cerebri":
    "A dural fold that descends into the fissure separating the cerebral hemispheres.",
  "Tentorium cerebelli":
    "A dural shelf separating the cerebellum from the overlying occipital lobes.",
  "Spinal dura":
    "The tough outer meningeal layer encloses the spinal cord and nerve roots in the vertebral canal.",
  "Central sulcus":
    "Separates frontal and parietal lobes between the primary motor and primary somatosensory cortices.",
  "Aqueduct of midbrain":
    "A narrow channel carrying cerebrospinal fluid from the third ventricle to the fourth.",
  "Third ventricle":
    "A midline cerebrospinal fluid space between the two sides of the diencephalon.",
  "Fourth ventricle":
    "A fluid space between the brainstem and cerebellum that opens into the subarachnoid space.",
  "Lateral ventricle":
    "A cerebrospinal fluid cavity in the cerebral hemisphere connected to the third ventricle by an interventricular foramen.",
  Habenula:
    "A region of the epithalamus containing the habenular nuclei.",
  "Septal nuclei":
    "A group of forebrain nuclei with connections to the hippocampus.",
  "Nucleus ambiguus":
    "Supplies motor fibers to muscles of the pharynx and larynx used during swallowing and speech.",
  "Nucleus of solitary tract":
    "Receives taste and visceral sensory input from cranial nerves VII, IX and X.",
};
const rules = [
  [
    /parathyroid/i,
    "Parathyroid hormone helps raise blood calcium by acting on bone and kidneys and promoting activation of vitamin D.",
  ],
  [
    /papillary muscle/i,
    "Contracts with the ventricle to tension the chordae tendineae, helping prevent an atrioventricular leaflet from prolapsing into the atrium.",
  ],
  [
    /leaflet of (tricuspid|mitral)/i,
    "Opens as blood enters the ventricle. During ventricular contraction it meets the other leaflet or leaflets to prevent backflow into the atrium.",
  ],
  [
    /leaflet/i,
    "This semilunar cusp opens during ventricular ejection and closes as arterial pressure exceeds ventricular pressure, limiting backflow.",
  ],
  [
    /thymus/i,
    "Developing T cells mature and undergo selection in the thymus. Thymic tissue normally decreases after puberty.",
  ],
  [
    /parotid duct|submandibular duct/i,
    "Carries saliva from the associated gland into the mouth to moisten food and aid swallowing.",
  ],
  [
    /parotid gland|sublingual gland|submandibular gland/i,
    "Produces saliva to lubricate the mouth, protect oral tissues and help form a bolus for swallowing.",
  ],
  [
    /pancreatic duct/i,
    "Conveys enzyme-rich pancreatic secretions and bicarbonate toward the duodenum.",
  ],
  [
    /taenia/i,
    "A longitudinal band of smooth muscle along the colon that helps form the sacculations called haustra.",
  ],
  [
    /lobe of .*lung/i,
    "A subdivision of the lung ventilated by a lobar bronchus. Within the lobe, alveoli exchange oxygen and carbon dioxide with pulmonary capillaries.",
  ],
  [
    /segmental bronchus/i,
    "Conducts air into a bronchopulmonary segment. Branching patterns and the number of segments can vary.",
  ],
  [
    /lobar bronchus/i,
    "Supplies a lung lobe and divides into smaller segmental bronchi.",
  ],
  [
    /tibial collateral/i,
    "Supports the medial knee and checks valgus stress, which tends to open the joint on its inner side.",
  ],
  [
    /intervertebral disc/i,
    "A strong outer annulus surrounds a hydrated core between neighboring vertebral bodies. Together they distribute compression and allow small movements.",
  ],
  [
    /nucleus pulposus/i,
    "The hydrated core of an intervertebral disc helps distribute pressure to the surrounding annulus.",
  ],
  [
    /thoracolumbar fascia/i,
    "One layer of the fascial complex spanning the lower back. Its attachments help transfer tension between the trunk and limbs.",
  ],
  [
    /tarsus/i,
    "A dense connective tissue plate gives the eyelid shape and contains glands that supply the oily layer of the tear film.",
  ],
  [
    /canaliculus/i,
    "A small tear drainage channel near the inner corner of the eyelid leads toward the lacrimal sac.",
  ],
  [
    /central canal/i,
    "A narrow channel continuous with the fourth ventricle. Portions may be closed in adults.",
  ],
  [
    /cingulate gyrus/i,
    "The cingulate gyrus lies on the medial surface of the cerebral hemisphere, curving around the corpus callosum.",
  ],
  [
    /sulcus|sulci/i,
    "A surface landmark on the folded cerebral cortex. Use it to orient the adjacent gyri.",
  ],
  [
    /putamen|caudate|globus pallidus|lentiform/i,
    "A basal ganglia structure participating in circuits that regulate movement. The lentiform nucleus groups the putamen and globus pallidus.",
  ],
  [
    /vestibular nuclei/i,
    "Integrate information about head motion and orientation to guide eye movements and posture.",
  ],
  [
    /cochlear nucleus/i,
    "Receives auditory information from the cochlear nerve and sends it into brainstem hearing pathways.",
  ],
  [
    /salivatory nucleus/i,
    "Contains parasympathetic neurons involved in controlling glandular secretion.",
  ],
  [
    /oculomotor|abducens|trochlear/i,
    "Part of the brainstem circuitry controlling the eyes. The accessory oculomotor nucleus regulates pupil constriction and accommodation.",
  ],
  [
    /hypoglossal/i,
    "Motor neurons in this medullary nucleus control most muscles of the tongue.",
  ],
  [
    /facial nerve/i,
    "Motor neurons in the pons send axons to muscles of facial expression.",
  ],
  [
    /vagus/i,
    "A medullary source of parasympathetic output to thoracic and abdominal organs.",
  ],
];
const kindNotes = {
  "Fibrous sheath":
    "The fibrous digital sheath keeps the flexor tendons near the finger bones. Its pulleys include crossing bands called cruciform pulleys.",
  "Lymph node group":
    "Lymph arriving through afferent vessels is screened by immune cells before leaving through efferent vessels. One surface may represent several nearby nodes.",
  "Joint capsule":
    "A fibrous sleeve surrounds the joint. The synovial lining produces fluid that lubricates the articulating surfaces.",
  "Tendon sheath":
    "A synovial sleeve allows the enclosed tendon to glide with reduced friction as the joint moves.",
  Bursa:
    "This small fluid-filled sac reduces friction where neighboring soft tissues slide over each other or over bone.",
  Fascia:
    "Dense connective tissue forms a sheet or partition that separates adjacent structures and transmits tension.",
  Ligament:
    "A fibrous band connecting adjacent structures. Its attachment sites help determine which movements tighten the band.",
  Membrane:
    "A thin sheet of tissue spanning an opening or connecting neighboring structures.",
  Retinaculum:
    "A thickened fibrous band holds tendons close to underlying structures during movement.",
  "Articular disc":
    "A fibrocartilaginous pad distributes load and improves the fit between opposing joint surfaces.",
  "Cartilaginous joint":
    "A union through cartilage that accommodates limited motion while transmitting load.",
  "Surface region":
    "This patch identifies a surface landmark. The skin forms a barrier, contains sensory receptors and helps regulate temperature. Borders mark named regions.",
  Hair: "Hair shafts consist of keratin produced by follicles. Their distribution and density vary between individuals.",
  "Nail unit":
    "The keratinized nail plate protects the tip of the digit. The surrounding nail folds help protect the growing nail.",
};
export function study(a) {
  if (a.source==="OA3D") return notes[a.name]||("Female reference · "+library[a.system][2]);
  if (a.parentId)
    return (
      "Tendinous tissue of " +
      a.name.split(" · ")[0] +
      ". Collagen fibers transmit tension between muscle and attachment sites. This selection can include more than one tendon or sheet."
    );
  if (notes[a.name]) return notes[a.name];
  if (a.system === "Hepatic")
    return "A functional territory of the liver supplied by a branch of the portal vein, with accompanying arterial and biliary branches. Switch to Digestive to see the outer surface.";
  if (["Nerves", "Arteries", "Veins", "Muscles", "Skeleton"].includes(a.system))
    return null;
  return (
    kindNotes[a.kind] || rules.find(([pattern]) => pattern.test(a.name))?.[1]
  );
}
