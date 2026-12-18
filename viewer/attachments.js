// Compact learning summaries. The name before the first separator identifies
// a muscle, subdivision, or family when serial segments share attachments.
const entries = `
Deltoid|Lateral clavicle, acromion and scapular spine|Deltoid tuberosity on the lateral humerus|Axillary nerve · C5–C6
Acromial part of deltoid|Acromion of the scapula|Deltoid tuberosity|Axillary nerve · C5–C6
Clavicular part of deltoid|Anterior edge of the lateral clavicle|Deltoid tuberosity|Axillary nerve · C5–C6
Scapular spinal part of deltoid|Spine of the scapula|Deltoid tuberosity|Axillary nerve · C5–C6
Supraspinatus|Supraspinous fossa, above the scapular spine|Upper facet of the humeral greater tubercle|Suprascapular nerve · C5–C6
Infraspinatus|Infraspinous fossa, below the scapular spine|Middle facet of the greater tubercle|Suprascapular nerve · C5–C6
Subscapularis|Subscapular fossa on the rib-facing surface|Lesser tubercle of the humerus|Upper and lower subscapular nerves
Teres minor|Upper lateral margin of the scapula|Lower facet of the greater tubercle|Axillary nerve · C5–C6
Teres major|Posterior surface of the inferior scapular angle|Medial lip of the humeral intertubercular groove|Lower subscapular nerve
Latissimus dorsi|Lower thoracic spine, thoracolumbar fascia, iliac crest and lower ribs|Floor of the intertubercular groove|Thoracodorsal nerve · C6–C8
Clavicular head of pectoralis major|Anterior face of the medial clavicle|Lateral lip of the humeral intertubercular groove|Pectoral nerves, mainly lateral
Sternocostal head of pectoralis major|Sternum and costal cartilages|Lateral lip of the humeral intertubercular groove|Medial and lateral pectoral nerves
Abdominal part of pectoralis major|External oblique aponeurosis and anterior rectus sheath|Common pectoral tendon on the humerus|Pectoral nerves
Pectoralis minor|Front of ribs 3–5 near the costal cartilages|Medial side of the coracoid process|Medial pectoral nerve
Subclavius|Junction of rib 1 and its costal cartilage|Groove beneath the middle of the clavicle|Nerve to subclavius · C5–C6
Serratus anterior|Outer surfaces of the upper eight or nine ribs|Costal face of the medial scapular border, especially the inferior angle|Long thoracic nerve · C5–C7
Rhomboid major|Spinous processes of T2–T5|Medial scapular margin below the spine|Dorsal scapular nerve
Rhomboid minor|Lower nuchal ligament and C7–T1 spinous processes|Medial end of the scapular spine|Dorsal scapular nerve
Levator scapulae|Transverse processes of C1–C4|Upper medial scapular border|Dorsal scapular nerve and cervical branches C3–C4
Trapezius|Occiput, nuchal ligament and C7–T12 spinous processes|Lateral clavicle, acromion and scapular spine|Accessory nerve (XI) for movement, C3–C4 for proprioception
Descending part of trapezius|Occiput and nuchal ligament|Lateral third of the clavicle|Spinal accessory nerve (XI)
Transverse part of trapezius|Lower cervical and upper thoracic spinous processes|Acromion and scapular spine|Spinal accessory nerve (XI)
Ascending part of trapezius|Middle and lower thoracic spinous processes|Medial end of the scapular spine|Spinal accessory nerve (XI)
Long head of biceps brachii|Supraglenoid tubercle and superior labrum of the scapula|Radial tuberosity and bicipital aponeurosis|Musculocutaneous nerve · C5–C6
Short head of biceps brachii|Tip of the coracoid process|Radial tuberosity and bicipital aponeurosis|Musculocutaneous nerve · C5–C6
Long head of triceps brachii|Infraglenoid tubercle of the scapula|Olecranon through the common triceps tendon|Radial nerve
Medial head of triceps brachii|Posterior humerus below the radial groove|Olecranon of the ulna|Radial nerve
Lateral head of triceps brachii|Posterior humerus above the radial groove|Olecranon through the triceps tendon|Radial nerve
Coracobrachialis|Apex of the coracoid process|Medial humeral shaft near its midpoint|Musculocutaneous nerve
Anconeus|Lateral epicondyle of the humerus|Lateral olecranon and adjacent posterior ulna|Radial nerve
Brachioradialis|Lateral supracondylar ridge of the humerus|Distal radius just above the styloid|Radial nerve · C5–C6
Pronator teres|Medial humeral epicondyle and ulnar coronoid process|Outer side of the middle radius|Median nerve
Pronator quadratus|Distal anterior ulna|Distal anterior radius|Anterior interosseous branch of the median nerve
Supinator|Lateral epicondyle, nearby ligaments and supinator crest of ulna|Proximal radius, wrapping around its shaft|Deep branch of radial nerve
Flexor carpi ulnaris|Medial epicondyle, olecranon and posterior ulnar border|Pisiform, with ligament connections to hamate and metacarpal 5|Ulnar nerve
Flexor carpi radialis|Common flexor origin at the medial epicondyle|Base of metacarpal 2, often with a slip to 3|Median nerve
Palmaris longus|Medial epicondyle of the humerus|Palmar aponeurosis and flexor retinaculum|Median nerve
Flexor digitorum superficialis|Medial epicondyle, coronoid process and anterior radius|Sides of the middle phalanges of digits 2–5|Median nerve
Flexor digitorum profundus|Proximal anterior ulna and interosseous membrane|Bases of distal phalanges of digits 2–5|Anterior interosseous nerve for digits 2–3 and ulnar nerve for 4–5, with variation
Flexor pollicis longus|Anterior radius and interosseous membrane|Base of the distal thumb phalanx|Anterior interosseous nerve
Extensor carpi ulnaris|Lateral epicondyle and posterior border of the ulna|Base of metacarpal 5|Posterior interosseous nerve
Extensor carpi radialis longus|Lateral supracondylar ridge|Dorsal base of metacarpal 2|Radial nerve
Extensor carpi radialis brevis|Common extensor tendon at the lateral epicondyle|Dorsal base of metacarpal 3|Deep branch of radial nerve
Extensor digitorum|Lateral epicondyle|Extensor hoods over fingers 2–5|Posterior interosseous nerve
Extensor digiti minimi|Common extensor tendon|Extensor hood of the little finger|Posterior interosseous nerve
Extensor indicis|Distal posterior ulna and interosseous membrane|Extensor hood of the index finger|Posterior interosseous nerve
Extensor pollicis longus|Posterior ulna and interosseous membrane|Dorsal base of the distal thumb phalanx|Posterior interosseous nerve
Extensor pollicis brevis|Posterior radius and interosseous membrane|Dorsal base of the proximal thumb phalanx|Posterior interosseous nerve
Abductor pollicis longus|Posterior radius, ulna and intervening membrane|Base of metacarpal 1|Posterior interosseous nerve
Abductor pollicis brevis|Scaphoid, trapezium and flexor retinaculum|Radial side of the proximal thumb phalanx|Recurrent branch of median nerve
Opponens pollicis|Trapezium and flexor retinaculum|Radial margin of metacarpal 1|Recurrent branch of median nerve
Flexor pollicis brevis|Flexor retinaculum and radial carpal bones|Radial base of the proximal thumb phalanx through a sesamoid|The median nerve usually supplies the superficial head. The deep head can receive fibers from both ulnar and median nerves.
Adductor pollicis|Capitate and metacarpals 2–3|Ulnar side of the proximal thumb phalanx|Deep branch of ulnar nerve
Abductor digiti minimi of hand|Pisiform and adjacent tendon of flexor carpi ulnaris|Ulnar base of the little finger proximal phalanx|Deep branch of ulnar nerve
Flexor digiti minimi of hand|Hook of hamate and flexor retinaculum|Base of proximal phalanx 5|Deep branch of ulnar nerve
Opponens digiti minimi muscle of hand|Hook of hamate and flexor retinaculum|Ulnar side of metacarpal 5|Deep branch of ulnar nerve
Palmar interossei muscles|Palmar aspects of metacarpals 2, 4 and 5|Proximal phalanges and extensor hoods facing digit 3|Deep branch of ulnar nerve
Iliacus|Iliac fossa and inner margin of the iliac crest|Lesser trochanter and nearby femur through iliopsoas|Femoral nerve
Psoas major|Lower thoracic and lumbar vertebrae|Lesser trochanter via the iliopsoas tendon|Anterior branches of upper lumbar nerves
Gluteus maximus|Posterior ilium, sacrum, coccyx and sacrotuberous ligament|Iliotibial tract and gluteal tuberosity|Inferior gluteal nerve
Gluteus medius|Outer ilium between the posterior and anterior gluteal lines|Lateral surface of the greater trochanter|Superior gluteal nerve
Gluteus minimus|Outer ilium between the anterior and inferior gluteal lines|Anterior aspect of the greater trochanter of the femur|Superior gluteal nerve
Tensor fasciae latae|Anterior iliac crest and nearby anterior superior iliac spine|Iliotibial tract, continuing to the anterolateral tibia|Superior gluteal nerve
Piriformis|Pelvic surface of the sacrum|Upper edge of the greater trochanter|Sacral plexus branches, usually S1–S2. The pattern varies and may include branches from the superior gluteal nerve.
Quadratus femoris|Lateral ischial tuberosity|Quadrate tubercle on the intertrochanteric crest|Nerve to quadratus femoris
Obturator internus|Pelvic side of the obturator membrane and surrounding bone|Medial greater trochanter via the lesser sciatic foramen|Nerve to obturator internus
Obturator externus|External obturator membrane and margins of the foramen|Trochanteric fossa|Posterior division of obturator nerve
Superior gemellus|Ischial spine|Medial greater trochanter with obturator internus|Nerve to obturator internus
Inferior gemellus|Upper ischial tuberosity|Medial greater trochanter with obturator internus|Nerve to quadratus femoris
Sartorius|Anterior superior iliac spine|Upper medial tibia through pes anserinus|Femoral nerve
Vastus lateralis|Greater trochanter and lateral lip of linea aspera|Patella through the quadriceps tendon, then tibial tuberosity through the patellar ligament|Femoral nerve · L2–L4
Vastus medialis|Intertrochanteric line and medial lip of linea aspera|Medial patella and extensor mechanism continuing to the tibial tuberosity|Femoral nerve · L2–L4
Vastus intermedius|Anterior and lateral surfaces of the femoral shaft|Deep quadriceps tendon to patella, then patellar ligament to tibial tuberosity|Femoral nerve · L2–L4
Adductor magnus|Inferior pubic ramus, ischial ramus and ischial tuberosity|Linea aspera, medial supracondylar line and adductor tubercle|Obturator nerve to adductor portion and tibial division of sciatic nerve to hamstring portion
Adductor longus|Pubic body near the pubic symphysis|Middle third of linea aspera|Obturator nerve
Adductor brevis|Body and inferior ramus of the pubis|Linea aspera of the femur|Obturator nerve
Adductor minimus|Inferior pubic ramus|Upper medial femoral shaft near the gluteal tuberosity|Obturator nerve
Pectineus|Pecten pubis on the superior pubic ramus|Pectineal line below the lesser trochanter|Femoral nerve, sometimes additional obturator supply
Gracilis|Body and inferior ramus of pubis|Medial proximal tibia through pes anserinus|Obturator nerve
Long head of biceps femoris|Ischial tuberosity|Lateral fibular head|Tibial division of sciatic nerve
Short head of biceps femoris|Lateral linea aspera and lateral supracondylar line|Fibular head via the common biceps tendon|Common fibular division of sciatic nerve
Semitendinosus|Ischial tuberosity with the long head of biceps femoris|Anteromedial tibia at pes anserinus|Tibial division of sciatic nerve
Semimembranosus|Superolateral ischial tuberosity|Medial condyle of the tibia|Tibial division of sciatic nerve
Tibialis anterior|Lateral tibial condyle, upper outer tibia and interosseous membrane|Medial cuneiform and first metatarsal base|Deep fibular nerve
Extensor digitorum longus|Lateral tibial condyle and upper anterior fibula|Dorsal expansions to middle and distal phalanges of toes 2–5|Deep fibular nerve
Extensor hallucis longus|Middle anterior fibula and adjacent membrane|Dorsal base of the distal great toe phalanx|Deep fibular nerve
Fibularis tertius|Lower anterior fibula|Dorsal fifth metatarsal base|Deep fibular nerve
Fibularis longus|Head and proximal lateral shaft of fibula|Plantar first metatarsal base and medial cuneiform|Superficial fibular nerve
Fibularis brevis|Lower lateral shaft of fibula|Tuberosity of metatarsal 5|Superficial fibular nerve
Lateral head of gastrocnemius|Lateral femoral condyle|Heel through the Achilles tendon|Tibial nerve · S1–S2
Medial head of gastrocnemius|Posterior femur above its medial condyle|Heel through the Achilles tendon|Tibial nerve · S1–S2
Plantaris|Lateral supracondylar line of the femur and adjacent knee capsule|Calcaneus, with a variable tendon attachment|Tibial nerve
Popliteus|Lateral femoral condyle and lateral meniscus|Posterior tibia above the soleal line|Tibial nerve
Tibialis posterior|Posterior tibia, fibula and intervening membrane|Mainly navicular tuberosity, with plantar extensions to tarsals and metatarsals|Tibial nerve
Flexor digitorum longus|Posterior tibia below soleal line|Plantar bases of distal phalanges of toes 2–5|Tibial nerve
Flexor hallucis longus|Posterior surface of the fibula|Plantar base of the distal great toe phalanx|Tibial nerve
Abductor hallucis|Medial calcaneal tubercle and plantar fascia|Medial base of the proximal great toe phalanx|Medial plantar nerve
Flexor hallucis brevis|Plantar cuboid and lateral cuneiform, with tendon fibers from tibialis posterior|Each side of the proximal great toe phalanx via sesamoids|Usually medial plantar nerve, with variable lateral contribution
Adductor hallucis|Bases of metatarsals 2–4 and plantar ligaments of the lesser toe joints|Lateral base of the proximal great toe phalanx|Deep branch of lateral plantar nerve
Abductor digiti minimi of foot|Calcaneal tuberosity and plantar aponeurosis|Lateral base of proximal phalanx 5|Lateral plantar nerve
Flexor digiti minimi of foot|Base of the fifth metatarsal|Base of proximal phalanx 5|Superficial branch of lateral plantar nerve
Opponens digiti minimi muscle of foot|Long plantar ligament and nearby fifth metatarsal base|Lateral side of metatarsal 5|Lateral plantar nerve
Extensor digitorum brevis|Upper outer calcaneus|Long extensor tendons of toes 2–4|Deep fibular nerve
Extensor hallucis brevis|Upper outer calcaneus|Dorsal base of proximal phalanx of the great toe|Deep fibular nerve
Flexor digitorum brevis|Medial calcaneal tubercle and plantar aponeurosis|Middle phalanges of toes 2–5|Medial plantar nerve
Lumbrical muscles of foot|Long toe flexor tendons|Medial extensor expansions of toes 2–5|Medial plantar nerve for first, lateral plantar nerve for remaining three
Quadratus plantae|Medial and lateral plantar surfaces of the calcaneus|Tendon of flexor digitorum longus|Lateral plantar nerve
Diaphragm|Xiphoid process, lower six ribs, upper lumbar vertebrae and arcuate ligaments|Central tendon of the diaphragm|Phrenic nerves · C3–C5
External intercostal|Lower border of the upper rib|Upper border of the next rib, with fibers running forward and down|Intercostal nerve of the same space
Internal intercostal muscles|Costal groove and inner surface of the rib above|Upper margin of the next rib, deep to the external layer|Intercostal nerves
Innermost intercostal muscles|Internal face of a rib|Inside of the next rib, deep to the neurovascular plane|Intercostal nerves
Transversus thoracis|Deep surface of the lower sternum and xiphoid|Inner costal cartilages, usually 2–6|Intercostal nerves
Levatores longi costarum|Lower thoracic transverse processes|Second rib below each attachment, near its angle|Posterior branches of thoracic spinal nerves
Levatores breves costarum|Transverse processes from C7 through T11|Next rib down between its tubercle and angle|Posterior branches of spinal nerves
Serratus posterior superior|Lower nuchal ligament and spinous processes near C7 to T3|Upper margins of ribs 2–5|Upper intercostal nerves
Serratus posterior inferior|Thoracolumbar fascia and spinous processes near T11 to L2|Lower margins of ribs 9–12|Lower intercostal and subcostal nerves
Rectus abdominis|Pubic crest and symphysis|Costal cartilages 5–7 and xiphoid process|Thoracoabdominal and subcostal nerves
External abdominal oblique|Outer surfaces of ribs 5–12|Linea alba, pubic tubercle and anterior iliac crest|Thoracoabdominal and subcostal nerves
Internal abdominal oblique|Thoracolumbar fascia, iliac crest and inguinal ligament|Lower ribs, linea alba and pubis|Lower thoracic nerves and L1 branches
Transversus abdominis|Inner lower costal cartilages, thoracolumbar fascia, iliac crest and inguinal ligament|Linea alba and pubis through a broad aponeurosis|Lower thoracic nerves and L1 branches
Pyramidalis|Front of the pubis|Lower linea alba|Subcostal nerve
Quadratus lumborum|Iliac crest and iliolumbar ligament|Rib 12 and transverse processes of L1–L4|Subcostal nerve and lumbar anterior rami
Coccygeus|Ischial spine|Side of the lower sacrum and coccyx|Lower sacral anterior rami
Iliococcygeus|Tendinous arch and ischial spine|Coccyx and anococcygeal body|Nerve to levator ani
Pubo-analis|Pubis|Region between the internal and external anal sphincters in descriptions of the female pelvic floor|Levator ani receives sacral nerve branches. Supply to this individual slip is uncertain.
Pubococcygeus|Pubis and front portion of the tendinous arch|Attachments vary with the subdivision. Some fibers reach the perineal body.|Nerve to levator ani
External anal sphincter|Perineal body anteriorly|Encircles the anal canal and attaches posteriorly near the coccyx|Inferior rectal branches of pudendal nerve and sacral branches
Lateral rectus|Common tendinous ring at the orbital apex|Lateral sclera ahead of the equator of the eye|Abducens nerve (VI)
Medial rectus|Common tendinous ring|Medial sclera ahead of the equator|Oculomotor nerve (III), inferior division
Superior rectus|Common tendinous ring|Superior sclera ahead of the equator|Oculomotor nerve (III), superior division
Inferior rectus|Common tendinous ring|Inferior sclera ahead of the equator|Oculomotor nerve (III), inferior division
Superior oblique|Sphenoid above the optic canal|Tendon turns through the trochlea to reach the upper lateral sclera behind the equator|Trochlear nerve (IV)
Inferior oblique|Anteromedial orbital floor on the maxilla|Lower lateral sclera behind the equator|Oculomotor nerve (III), inferior division
Levator palpebrae superioris|Lesser wing of sphenoid above the optic canal|Superior tarsal plate and upper eyelid skin via the levator aponeurosis|Oculomotor nerve (III), superior division
Orbicularis oculi|Medial margin of the orbit and nearby connective tissue|Skin around the orbit and lateral palpebral raphe|Facial nerve (VII)
Corrugator supercilii|Medial end of the superciliary arch|Skin of the eyebrow|Facial nerve (VII)
Procerus|Nasal bone and lateral nasal cartilage|Skin between the eyebrows|Facial nerve (VII)
Frontalis|Epicranial aponeurosis|Skin near the eyebrows|Temporal branches of facial nerve (VII)
Occipitalis|Superior nuchal line of the occipital bone|Epicranial aponeurosis|Posterior auricular branch of facial nerve (VII)
Temporoparietalis|Temporal region of the scalp, with variable fiber boundaries|Epicranial aponeurosis of the scalp|The nerve supply to this modeled slip has not been verified.
Nasalis|Maxilla beside the nose|Nasal bridge aponeurosis and cartilage of the ala|Facial nerve (VII)
Zygomaticus minor|Zygomatic bone|Upper lip|Facial nerve (VII)
Levator labii superioris|Infraorbital margin of the maxilla|Upper lip|Facial nerve (VII)
Depressor septi nasi|Incisive fossa of the maxilla|Mobile part of the nasal septum|Facial nerve (VII)
Levator nasolabialis|Frontal process of the maxilla|Nasal ala and upper lip|Facial nerve (VII)
Orbicularis oris|Muscle fibers converging at the mouth corners, with contributions from the maxilla and mandible|Skin and lining of both lips|Facial nerve (VII)
Zygomaticus major|Lateral zygomatic bone|Modiolus at the mouth corner|Facial nerve (VII)
Depressor anguli oris|Oblique line of mandible|Modiolus at the mouth corner|Facial nerve (VII)
Depressor labii inferioris|Mandible between the chin and mental foramen|Lower lip|Facial nerve (VII)
Levator anguli oris|Canine fossa of the maxilla|Modiolus at the mouth corner|Facial nerve (VII)
Risorius|Fascia in the parotid region, with a variable attachment|Modiolus at the mouth corner|Facial nerve (VII)
Mentalis|Incisive fossa of mandible|Skin of the chin|Facial nerve (VII)
Buccinator|Alveolar parts of both jaws opposite the molars and pterygomandibular raphe|Orbicularis oris near the mouth corner|Buccal branches of facial nerve (VII)
Platysma|Superficial fascia over the upper chest and shoulder|Lower mandible and skin of the lower face|Cervical branch of facial nerve (VII)
Masseter|Zygomatic arch|Outer surface of the ramus and angle of mandible|Masseteric nerve (V3)
Medial pterygoid|Medial face of the lateral pterygoid plate, palatine bone and maxillary tuberosity|Inner mandibular angle and adjoining ramus|Nerve to medial pterygoid (V3)
Lateral pterygoid|Greater wing of sphenoid and lateral surface of lateral pterygoid plate|Pterygoid fovea on the mandibular neck. Superior fibers can also attach to the joint capsule or disc.|Nerve to lateral pterygoid (V3)
Temporalis|Temporal fossa and deep temporal fascia|Coronoid process and front border of the mandibular ramus|Deep temporal nerves (V3)
Hyoglossus|Body and greater horn of the hyoid|Side of the tongue|Hypoglossal nerve (XII)
Genioglossus|Superior mental spine of the mandible|Tongue from tip to root and body of hyoid|Hypoglossal nerve (XII)
Digastric|Anterior belly from the digastric fossa of mandible, posterior belly from the mastoid notch|Intermediate tendon tethered to the hyoid|Anterior belly via nerve to mylohyoid (V3), posterior via facial nerve (VII)
Mylohyoid|Mylohyoid line of the mandible|Midline raphe and body of hyoid|Nerve to mylohyoid (V3)
Stylohyoid|Styloid process of temporal bone|Hyoid near the base of its greater horn|Facial nerve (VII)
Geniohyoid|Inferior mental spine of mandible|Body of hyoid|C1 fibers traveling with the hypoglossal nerve
Omohyoid|Superior scapular border near the suprascapular notch|Body of hyoid via two bellies joined by a tendon|Ansa cervicalis (C1–C3)
Sternohyoid|Manubrium and medial clavicle|Lower border of the hyoid body|Ansa cervicalis (C1–C3)
Sternothyroid|Back of the manubrium of the sternum and first costal cartilage|Oblique line of thyroid cartilage|Ansa cervicalis
Thyrohyoid|Oblique line of thyroid cartilage|Body and greater horn of hyoid|C1 fibers traveling with the hypoglossal nerve
Palatopharyngeus|Hard palate and palatine aponeurosis|Thyroid cartilage and pharyngeal wall|Pharyngeal plexus via vagus nerve (X)
Superior pharyngeal constrictor|Attachments include the pterygoid hamulus, pterygomandibular raphe and mandible|Pharyngeal raphe and pharyngeal tubercle of occipital bone|Pharyngeal plexus via vagus nerve (X)
Middle pharyngeal constrictor|Horns of hyoid and stylohyoid ligament|Pharyngeal raphe|Pharyngeal plexus via vagus nerve (X)
Inferior pharyngeal constrictor|Thyroid and cricoid cartilages|Upper fibers meet at the pharyngeal raphe. Lower fibers form a sling at the entrance to the esophagus.|Vagus nerve (X) through pharyngeal and laryngeal branches
Stylopharyngeus|Styloid process|Pharyngeal wall and thyroid cartilage|Glossopharyngeal nerve (IX)
Salpingopharyngeus|Cartilage of the auditory tube|Blends with palatopharyngeus|Pharyngeal plexus via vagus nerve (X)
Cricothyroid|Anterolateral cricoid arch|Lower margin and inferior horn of thyroid cartilage|External branch of superior laryngeal nerve (X)
Thyro-epiglottic part of thyro-arytenoid|Inner thyroid cartilage near its angle|Lateral margin of the epiglottis|Recurrent laryngeal nerve (X)
Thyro-arytenoid|Inner surface of thyroid cartilage near its angle|Anterolateral arytenoid cartilage|Recurrent laryngeal nerve (X)
Ary-epiglottic part of oblique arytenoid|Continuation from the arytenoid apex|Margin of the epiglottis in the aryepiglottic fold|Recurrent laryngeal nerve (X)
Oblique arytenoid|Muscular process of one arytenoid|Apex of the opposite arytenoid, continuing toward the epiglottis|Recurrent laryngeal nerve (X)
Transverse arytenoid|Posterior aspect of one arytenoid|Posterior aspect of the opposite arytenoid|Recurrent laryngeal nerves (X)
Lateral crico-arytenoid|Superior border of lateral cricoid arch|Muscular process of arytenoid|Recurrent laryngeal nerve (X)
Posterior crico-arytenoid|Posterior cricoid lamina|Muscular process of arytenoid|Recurrent laryngeal nerve (X)
Levator veli palatini|Petrous temporal bone and auditory tube cartilage|Palatine aponeurosis|Pharyngeal plexus via vagus nerve (X)
Tensor veli palatini|Sphenoid and auditory tube cartilage|Tendon turns around the pterygoid hamulus to enter the palatine aponeurosis|Mandibular nerve (V3) via nerve to medial pterygoid
Uvular muscle|Posterior nasal spine of the hard palate|Mucosa of the uvula|Pharyngeal plexus via vagus nerve (X)
Sternocleidomastoid|Manubrium and medial clavicle|Mastoid process and lateral superior nuchal line|Accessory nerve (XI) for movement, with cervical sensory contributions
Longus capitis|Anterior tubercles of C3–C6 transverse processes|Basilar occipital bone|Anterior rami of upper cervical nerves
Longus colli|Upper thoracic and cervical bodies and cervical transverse processes|Atlas, upper cervical bodies and middle cervical transverse processes|Anterior rami of cervical nerves
Rectus anterior capitis|Lateral mass and transverse process of atlas|Base of occipital bone in front of the condyle|Anterior rami of C1–C2
Rectus lateralis capitis|Transverse process of atlas|Jugular process of occipital bone|Anterior rami of C1–C2
Scalenus medius|Posterior tubercles of cervical transverse processes|First rib behind the subclavian artery groove|Cervical anterior rami
Scalenus posterior|Posterior tubercles of lower cervical transverse processes|Outer surface of second rib|Lower cervical anterior rami
Scalenus anterior|Anterior tubercles of C3–C6 transverse processes|Scalene tubercle on first rib|Cervical anterior rami
Obliquus inferior capitis|Spinous process of axis|Transverse process of atlas|Suboccipital nerve (C1 posterior ramus)
Obliquus superior capitis|Transverse process of atlas|Occipital bone between the nuchal lines|Suboccipital nerve (C1 posterior ramus)
Rectus posterior major capitis|Spinous process of axis|Lateral inferior nuchal line|Suboccipital nerve (C1 posterior ramus)
Rectus posterior minor capitis|Posterior tubercle of atlas|Medial inferior nuchal line|Suboccipital nerve (C1 posterior ramus)
Iliocostalis lumborum|Common erector tendon at sacrum and posterior iliac crest|Lumbar transverse processes and angles of lower ribs|Posterior rami of spinal nerves
Iliocostalis thoracis|Angles of lower ribs|Angles of upper ribs and C7 transverse process|Posterior rami of spinal nerves
Iliocostalis colli|Angles of ribs 3–6|Posterior tubercles of C4–C6 transverse processes|Cervical posterior rami
Longissimus thoracis|Lumbar vertebrae and the back of the pelvis|Thoracic transverse processes and ribs for the thoracic fibers|Posterior rami of spinal nerves
Longissimus capitis|Lower cervical and upper thoracic vertebrae|Mastoid process|Posterior rami of spinal nerves
Longissimus colli|Transverse processes of the upper thoracic vertebrae|Posterior tubercles of cervical transverse processes|Posterior rami of spinal nerves
Spinalis capitis|Lower cervical and upper thoracic spinous processes|Occiput, often merging with semispinalis capitis|Cervical posterior rami
Spinalis colli|Nuchal ligament and spinous processes near the cervicothoracic junction|Upper cervical spinous processes, especially C2|Cervical posterior rami
Spinalis thoracis|Lower thoracic and upper lumbar spinous processes|Upper thoracic spinous processes|Posterior rami of spinal nerves
Splenius capitis|Lower nuchal ligament and lower cervical to upper thoracic spinous processes|Mastoid process and lateral superior nuchal line|Cervical posterior rami
Splenius colli|Upper thoracic spinous processes|Transverse processes of upper cervical vertebrae|Cervical posterior rami
Multifidus colli|Articular processes of lower cervical vertebrae|Spinous processes typically two to four levels above|Cervical posterior rami
Multifidus thoracis|Thoracic transverse processes|Spinous processes typically two to four levels above|Posterior rami of spinal nerves
Multifidus lumborum|Sacrum, posterior ilium and lumbar mammillary processes|Spinous processes several levels above|Posterior rami of spinal nerves
Semispinalis thoracis|Lower thoracic transverse processes|Upper thoracic and lower cervical spinous processes|Posterior rami of spinal nerves
Semispinalis colli|Upper thoracic transverse processes|Spinous processes of C2–C5|Cervical posterior rami
Rotatores|Transverse processes, most distinct in the thorax|Lamina near the spinous process one or two levels above|Posterior rami of spinal nerves
Interspinales colli muscles|Upper aspect of a cervical spinous process|Underside of the adjacent spinous process above|Cervical posterior rami
Interspinales thoracis muscles|Thoracic spinous process where present|Next spinous process above|Thoracic posterior rami
Interspinales lumborum muscles|Upper aspect of a lumbar spinous process|Underside of the next spinous process above|Lumbar posterior rami
Dorsal parts of lateral intertransversarii lumborum muscles|Lumbar transverse process|Adjacent lumbar transverse process|Lumbar anterior rami
Ventral parts of lateral intertransversarii lumborum muscles|Lumbar transverse process|Adjacent lumbar transverse process|Lumbar anterior rami
`
  .trim()
  .split("\n");
const data = new Map(
  entries.map((row) => {
    const [name, ...fields] = row.trim().split("|");
    return [name, ["", ...fields]];
  }),
);
for (const [i, ordinal] of ["First", "Second", "Third", "Fourth"].entries()) {
  const ulnar = "Deep branch of ulnar nerve",
    plantar = "Lateral plantar nerve";
  data.set(ordinal + " lumbrical of hand", [
    "",
    i < 2
      ? "Radial side of the deep finger flexor tendon to digit " + (i + 2)
      : "Adjacent deep finger flexor tendons to digits " +
        (i + 1) +
        " and " +
        (i + 2),
    "Radial extensor expansion of digit " + (i + 2),
    i < 2 ? "Median nerve" : ulnar,
  ]);
  data.set(ordinal + " dorsal interosseous of hand", [
    "",
    "Facing surfaces of metacarpals " + (i + 1) + " and " + (i + 2),
    (i < 2 ? "Radial" : "Ulnar") +
      " base of the proximal phalanx and extensor expansion of digit " +
      [2, 3, 3, 4][i],
    ulnar,
  ]);
  data.set(ordinal + " dorsal interosseous of foot", [
    "",
    "Facing surfaces of metatarsals " + (i + 1) + " and " + (i + 2),
    (i ? "Lateral" : "Medial") +
      " base of the proximal phalanx of toe " +
      [2, 2, 3, 4][i],
    plantar,
  ]);
  if (i < 3)
    data.set(ordinal + " plantar interosseous of foot", [
      "",
      "Medial side of metatarsal " + (i + 3),
      "Medial base of the proximal phalanx of toe " + (i + 3),
      plantar,
    ]);
}
export function anatomyDetails(name) {
  return details[name] || data.get(name?.split(" ·")[0]);
}
const details = {
  "Biceps brachii": [
    "Flexes the elbow and rotates the forearm so the palm faces up. It assists shoulder flexion. The short head can also assist shoulder adduction.",
    "Long head at the supraglenoid tubercle and short head at the coracoid process of the scapula.",
    "Radial tuberosity and forearm fascia via the bicipital aponeurosis.",
    "Musculocutaneous nerve (C5–C6)",
  ],
  Brachialis: [
    "",
    "Distal half of the anterior humerus.",
    "Coronoid process and tuberosity of the ulna.",
    "Musculocutaneous nerve, with a variable radial contribution",
  ],
  "Triceps brachii": [
    "Extends the elbow. The long head also assists shoulder extension and adduction.",
    "Infraglenoid tubercle of the scapula and posterior humerus above and below the radial groove.",
    "Olecranon of the ulna.",
    "Radial nerve",
  ],
  Deltoid: [
    "Raises the arm away from the body. The anterior and posterior fibers guide flexion, extension and rotation.",
    "Lateral clavicle, acromion and scapular spine.",
    "Deltoid tuberosity of the humerus.",
    "Axillary nerve",
  ],
  "Pectoralis major": [
    "Brings the arm toward the trunk and rotates it inward. The clavicular head flexes the shoulder.",
    "Medial clavicle, sternum and upper costal cartilages, with variable abdominal fibers.",
    "Lateral lip of the intertubercular groove of the humerus.",
    "Medial and lateral pectoral nerves",
  ],
  "Rectus femoris": [
    "",
    "Anterior inferior iliac spine and ilium above the acetabulum.",
    "Patella and, via the patellar ligament, tibial tuberosity.",
    "Femoral nerve",
  ],
  Gastrocnemius: [
    "Points the foot downward and bends the knee.",
    "Femur just above the medial and lateral condyles.",
    "Posterior calcaneus via the Achilles tendon.",
    "Tibial nerve",
  ],
  Soleus: [
    "",
    "Posterior proximal fibula and soleal line of the tibia.",
    "Posterior calcaneus via the Achilles tendon.",
    "Tibial nerve",
  ],
  "Biceps femoris": [
    "Both heads flex the knee and turn the bent leg outward. The long head also extends the hip.",
    "Ischial tuberosity for the long head and posterior femur for the short head.",
    "Head of the fibula.",
    "Sciatic nerve via its tibial and common fibular divisions",
  ],
};
