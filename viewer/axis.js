// Model coordinates +X subject left, +Y superior, +Z anterior.
// Camera world columns are the screen right, screen up and near directions.
export function orientationLabels(matrix){
 const positive=["L","S","A"],negative=["R","I","P"];
 function ends(offset){
  let k=0;for(let i=1;i<3;i++)if(Math.abs(matrix[offset+i])>Math.abs(matrix[offset+k]))k=i;
  return matrix[offset+k]>0?[negative[k],positive[k]]:[positive[k],negative[k]]
 }
 const [left,right]=ends(0),[bottom,top]=ends(4),near=ends(8)[1];
 const name={A:"Anterior",P:"Posterior",L:"Left side",R:"Right side",S:"Superior",I:"Inferior"}[near];
 return {left,right,top,bottom,name,caption:name+" · ↑ "+top+" ↓ "+bottom}
}
