// Complementary entries for structures without an independently verified 3D surface.
export const references = [
  [
    "Semispinalis capitis",
    "Transversospinal muscles",
    "Extends the head and can rotate it to the opposite side. Its fibers may blend with spinalis capitis.",
  ],
  [
    "Styloglossus",
    "Tongue",
    "Retracts the tongue and raises its sides during swallowing.",
  ],
  [
    "Palatoglossus",
    "Tongue",
    "Elevates the back of the tongue and helps narrow the opening from the mouth to the pharynx.",
  ],
  [
    "Superior longitudinal muscle of tongue",
    "Tongue",
    "Shortens the tongue and curls its tip and edges upward.",
  ],
  [
    "Inferior longitudinal muscle of tongue",
    "Tongue",
    "Shortens the tongue and bends its tip downward.",
  ],
  [
    "Transverse muscle of tongue",
    "Tongue",
    "Narrows and lengthens the tongue.",
  ],
  ["Vertical muscle of tongue", "Tongue", "Flattens and broadens the tongue."],
  [
    "Vocalis",
    "Larynx",
    "Adjusts local tension along the vocal fold to fine-tune phonation.",
  ],
  [
    "Oblique arytenoid",
    "Larynx",
    "Draws the arytenoid cartilages together and contributes to closure of the laryngeal inlet. The aryepiglottic extension is modeled separately.",
  ],
  [
    "Subcostales",
    "Breathing and ribs",
    "Span multiple intercostal spaces on the inner lower thoracic wall and assist rib depression.",
  ],
  [
    "Palmaris brevis",
    "Hypothenar muscles",
    "Wrinkles the skin along the little-finger side of the palm and helps deepen the hollow of the hand.",
  ],
  [
    "Psoas minor",
    "Posterior abdominal wall",
    "A variable muscle in front of psoas major. It may assist flexion of the spine.",
  ],
  [
    "Articularis genus",
    "Anterior thigh",
    "May help lift the synovial tissue above the kneecap as the knee straightens. Its contribution apart from the quadriceps is uncertain.",
  ],
  [
    "Stapedius",
    "Middle ear",
    "Limits stapes movement and reduces transmission of some sound vibrations to the inner ear.",
  ],
  [
    "Tensor tympani",
    "Middle ear",
    "Pulls the malleus inward to tension the eardrum and damp vibration.",
  ],
  ["Auricularis anterior", "External ear", "Its pull is directed forward. The ear muscles often contract together, with little visible movement."],
  ["Auricularis superior", "External ear", "Its pull is directed upward. Other ear muscles may contract at the same time."],
  ["Auricularis posterior", "External ear", "Its pull is directed backward. Other ear muscles may contract at the same time."],
  [
    "Ischiocavernosus",
    "Perineum",
    "Covers the crus of the penis or clitoris in the superficial perineal pouch.",
  ],
  [
    "Bulbospongiosus",
    "Perineum",
    "Surrounds the bulb of the penis in males. Contraction helps expel fluid from the spongy urethra. In females the muscle lies over the vestibular bulbs.",
  ],
  [
    "Superficial transverse perineal",
    "Perineum",
    "Helps anchor the perineal body between the ischial tuberosities.",
  ],
  [
    "Deep transverse perineal",
    "Perineum",
    "A muscle described in the deep perineal pouch in males. The arrangement of deep perineal tissues differs between sexes.",
  ],
  [
    "External urethral sphincter",
    "Perineum",
    "Compresses the urethra to provide voluntary control of urinary continence.",
  ],
  [
    "Compressor urethrae",
    "Perineum",
    "In the female urethral sphincter complex, assists compression of the urethra.",
  ],
  [
    "Urethrovaginal sphincter",
    "Perineum",
    "In the female perineum, encircles the urethra and vagina and contributes to continence.",
  ],
  [
    "Iliocapsularis",
    "Hip stabilizers",
    "Lies deep to rectus femoris, where it may tension the front of the hip capsule. Its functional contribution is still being studied.",
  ],
];
export const referenceGroups = {
  "Middle ear":
    "These small muscles change the stiffness of the chain of auditory ossicles, modifying mechanical transmission to the inner ear.",
  "External ear":
    "The auricular muscles move the pinna slightly. Voluntary control varies among people.",
  Perineum:
    "The superficial perineal pouch contains muscles around erectile tissues. The external urethral sphincter helps control urine flow.",
  "Hip stabilizers":
    "Several deep muscles of the hip help stabilize the femoral head in its socket.",
  "Anterior thigh":
    "The quadriceps straighten the knee while deeper fibers help control the adjacent joint lining.",
  "Posterior abdominal wall":
    "Muscles along the back wall of the abdomen stabilize the spine and contribute to movements of the trunk and hips.",
};
const bones = {
  Femur:
    "The thigh bone carries load from the hip socket to the knee. Its head meets the acetabulum and its condyles meet the tibia.",
  Patella:
    "A sesamoid bone in the quadriceps tendon. It glides on the femur and increases the leverage of the knee extensors.",
  Tibia:
    "The main load-bearing bone of the leg. Its upper surface meets the femur and its medial malleolus forms the inner ankle.",
  Fibula:
    "The slender lateral bone of the leg provides muscle attachments and forms the outer ankle at the lateral malleolus.",
  Talus:
    "Receives weight from the tibia at the ankle and transfers it to the heel and forefoot.",
  Calcaneus:
    "The heel bone supports the rear of the foot and receives the pull of the Achilles tendon.",
  "Hip bone":
    "The ilium, ischium and pubis meet at the acetabulum to form the socket of the hip.",
  Sacrum:
    "Fused sacral vertebrae form the back wall of the pelvis and transmit spinal loads into the two hip bones.",
  Coccyx:
    "The terminal portion of the vertebral column provides attachments for pelvic floor muscles and ligaments.",
  Scapula:
    "A triangular shoulder blade whose glenoid cavity receives the humeral head. Its acromion meets the clavicle.",
  Clavicle:
    "Braces the shoulder away from the thorax and connects the scapula to the sternum.",
  Humerus:
    "The upper arm bone meets the scapula at the shoulder and the radius and ulna at the elbow.",
  Radius:
    "The forearm bone on the thumb side. Its distal end meets the wrist and rotates around the ulna during pronation.",
  Ulna: "The forearm bone on the little-finger side. Its trochlear notch forms the elbow hinge with the humerus.",
  "Frontal bone":
    "Forms the forehead, roof of each orbit and part of the floor of the anterior cranial cavity.",
  "Parietal bone":
    "Forms the upper side and roof of the cranium and meets its fellow at the sagittal suture.",
  "Temporal bone":
    "Houses the organs of hearing and balance and forms the cranial part of the jaw joint.",
  "Occipital bone":
    "Forms the back and base of the skull. Its condyles articulate with the atlas beside the foramen magnum.",
  "Sphenoid bone":
    "Spans the skull base, contributes to the orbits and supports the pituitary gland in the sella turcica.",
  "Ethmoid bone":
    "Forms portions of the nasal cavity, nasal septum and medial walls of the orbits.",
  Vomer: "Forms the lower posterior part of the bony nasal septum.",
  "Lacrimal bone":
    "A small plate in the medial orbital wall associated with tear drainage.",
  "Hyoid bone":
    "Suspended in the neck by muscles and ligaments, the hyoid anchors the tongue and moves during swallowing.",
  Mandible:
    "The mobile lower jaw supports the lower teeth and meets the temporal bones at the jaw joints.",
  Maxilla:
    "Forms the upper jaw, carries the upper teeth and contributes to the hard palate and floor of the orbit.",
  "Zygomatic bone":
    "Forms the prominence of the cheek and contributes to the outer wall of the orbit.",
  "Nasal bone": "Forms one side of the bony bridge of the nose.",
  "Palatine bone":
    "Forms the rear part of the hard palate and contributes to the nasal cavity.",
  "Inferior nasal concha bone":
    "A curved shelf in the lateral nasal wall that increases the surface available for conditioning inhaled air.",
  Malleus:
    "Receives vibration from the tympanic membrane and transfers it to the incus.",
  Incus: "The middle ossicle links the malleus to the stapes.",
  Stapes:
    "Its footplate transmits vibration to the oval window of the inner ear.",
  "Atlas (C1)":
    "The ring-shaped first cervical vertebra supports the skull and allows nodding at the occipital condyles.",
  "Axis (C2)": "Its dens provides a pivot for rotation of the atlas and head.",
  "Manubrium of sternum":
    "The upper portion of the breastbone meets the clavicles and first costal cartilages.",
  "Body of sternum":
    "The central portion of the breastbone anchors costal cartilages along its sides.",
  "Xiphoid process":
    "The inferior tip of the sternum provides attachments for abdominal muscles and the diaphragm.",
};
export function boneNote(name) {
  return (
    bones[name] ||
    [
      [
        /^Vertebra C/,
        "A cervical vertebra in the neck that supports the head and surrounds the spinal canal.",
      ],
      [
        /^Vertebra T/,
        "A thoracic vertebra that articulates with ribs and forms part of the back of the rib cage.",
      ],
      [
        /^Vertebra L/,
        "A lumbar vertebra whose large body supports substantial load while allowing movement in the lower back.",
      ],
      [
        / rib$/,
        "A curved bone connecting to the thoracic spine. The ribs protect the chest and move with breathing.",
      ],
      [
        /phalanx/,
        "A digit bone positioned " +
          (name.startsWith("Distal")
            ? "at the tip."
            : name.startsWith("Middle")
              ? "between the proximal and distal phalanges."
              : "at the base of the digit."),
      ],
      [
        /metacarpal/,
        "A long bone of the palm that connects the carpus to a proximal finger phalanx.",
      ],
      [
        /metatarsal/,
        "A long forefoot bone that connects the tarsus to a toe and transfers weight during walking.",
      ],
      [
        /cuneiform|Cuboid|Navicular/,
        "A tarsal bone that helps maintain the arches and distribute forces through the midfoot.",
      ],
      [
        /Sesamoid/,
        "Small bones embedded in tendons under the great toe that distribute pressure and improve flexor leverage.",
      ],
      [
        /Scaphoid|Lunate|Triquetrum|Pisiform/,
        "A carpal bone in the proximal row of the wrist. The pisiform lies on the palmar surface of the triquetrum.",
      ],
      [
        /Trapezium|Trapezoid|Capitate|Hamate/,
        "A carpal bone in the distal wrist row, which connects to the metacarpals at the base of the hand.",
      ],
    ].find(([pattern]) => pattern.test(name))?.[1]
  );
}
