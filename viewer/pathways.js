export const lessons=[
 ["Voluntary movement","11139",[
 ["Precentral gyrus","Motor cortex helps direct a reach. Planning and feedback also involve other regions."],
 ["Base of peduncle","Descending motor fibers travel through the midbrain."],
 ["Pyramid of medulla oblongata","Many fibers cross near the lower medulla before continuing into the cord."],
 ["Lateral corticospinal tract","Descending signals influence spinal circuits that control limb movement."]]],
 ["Touch and position","11142",[
 ["Gracile fasciculus","Fine touch and position signals from the lower body travel up this column."],
 ["Medulla oblongata","After a relay in the medulla, fibers cross and ascend toward the thalamus."],
 ["Thalamus","A relay directs information about the body toward sensory cortex."],
 ["Postcentral gyrus","Cortex helps distinguish where a touch occurred."]]],
 ["Vision","553189",[
 ["Optic nerve (II)","Each optic nerve carries retinal signals from one eye."],
 ["Optic chiasm","Fibers from the nasal half of each retina cross here."],
 ["Optic tract","Each tract carries information about the opposite visual field."],
 ["Lateral geniculate body","This thalamic relay sends signals toward visual cortex."],
 ["Calcarine sulcus","Primary visual cortex lies along the banks of this groove."]]],
 ["Hearing","532311",[
 ["Cochlear nerve","Hair cells in the cochlea signal to fibers that carry sound information."],
 ["Anterior cochlear nucleus","One early relay in the brainstem. Later processing involves both sides."],
 ["Inferior colliculus","This midbrain region brings together multiple auditory inputs."],
 ["Medial geniculate body","A thalamic relay passes auditory information to the cortex."],
 ["Transverse temporal gyri","Auditory cortex here helps analyze sound."]]],
 ["Memory formation","575732",[
 ["Hippocampus","Linking a parking place to its surroundings involves the hippocampus."],
 ["Fornix","This bundle carries some hippocampal signals to other parts of the memory network."],
 ["Mammillary body","This is one relay in a wider circuit for recall. Memories are distributed."]]],
 ["Emotion and context","537102",[
 ["Hippocampus","A familiar setting can change what a sound means to you."],
 ["Amygdaloid body","Amygdala circuits help assess emotional significance and learn associations."],
 ["Hypothalamus","Some responses recruit autonomic and hormonal changes. This is one example, not a universal sequence."]]],
 ["Language network","PMC8895248",[
 ["Superior temporal gyrus (Lateral part)","Temporal regions participate in analyzing speech sounds."],
 ["Middle temporal gyrus","A wider network helps relate words to meaning."],
 ["Opercular part of inferior frontal gyrus","Inferior frontal regions contribute to language production. Dominance and organization vary."]]],
 ["Balance and coordination","557380",[
 ["Vestibular nerve","Inner ear sensors report head motion and orientation."],
 ["Vestibular nuclei","Brainstem circuits combine head motion with visual and body signals."],
 ["Flocculus","The cerebellum helps tune eye movements as the head moves."]]],
 ["Pain pathways","534269",[
 ["Posterior horn of spinal cord","Incoming signals about potential harm reach spinal circuits."],
 ["Lateral spinothalamic tract","Many second-order fibers cross in the cord and ascend toward the brain."],
 ["Thalamus","Several relays pass information onward. Pain also depends on context."],
 ["Postcentral gyrus","Sensory cortex helps locate a stimulus. No single center produces the experience of pain."]]],
 ["Stretch reflex","541028",[
 ["Posterior root of spinal nerve","Muscle stretch increases sensory firing into the cord."],
 ["Anterior horn of spinal cord","A sensory fiber can excite a motor neuron directly."],
 ["Anterior root of spinal nerve","Motor fibers leave the cord and can contract the stretched muscle."]]],
 ["Cerebral circulation","68002941",[
 ["Internal carotid artery","The carotids supply the anterior circulation."],
 ["Anterior cerebral artery","These branches supply medial areas of the hemispheres."],
 ["Anterior communicating artery","A short connection links the two anterior cerebral arteries."],
 ["Posterior communicating artery","These vessels connect anterior and posterior circulations. Flow direction can vary."],
 ["Posterior cerebral artery","These vessels usually arise from the basilar artery. This is a tour of connections, not measured flow."]]],
 ["CSF circulation","519007",[
 ["Lateral ventricle","Choroid plexus produces much of the fluid. It reaches the third ventricle via paired openings."],
 ["Third ventricle","This midline chamber connects to the cerebral aqueduct."],
 ["Aqueduct of midbrain","The narrow channel passes through the midbrain."],
 ["Fourth ventricle","Fluid can exit into spaces around the brain and cord. Those spaces are not traced here."]]]
];
export const sourceFor=id=>id.startsWith("PMC")?"https://pmc.ncbi.nlm.nih.gov/articles/"+id+"/":"https://www.ncbi.nlm.nih.gov/books/NBK"+id+"/";
