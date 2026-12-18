// All pixels stay in this browser. Captures never enter saved views or URLs.
export function markup(el, frame) {
  el.innerHTML =
    '<h3>Mark up this frame</h3><p>Draw or tap to add a marker. Export a PNG before leaving. Edits are temporary and do not alter the 3D body.</p><select aria-label="Drawing tool"><option>Pen</option><option>Pin</option><option>Text</option><option>Pain spot</option><option>Area</option></select><input id="caption-input" aria-label="Label text" placeholder="Enter label, then tap image" maxlength="45" hidden><div id="art"></div><div class="study-grid"><button id="undo-mark">Undo mark</button><button id="clear-mark">Clear marks</button></div><button id="export-png" class="accent">Preview and export PNG</button><p role="status" id="art-status"></p><details><summary>Overlay a reference image</summary><p>Choose a de-identified PNG or JPEG under 8 MB. It stays local unless you share the export. Align it manually and use the opacity slider to compare. This is a visual aid only.</p><input type="file" accept="image/png,image/jpeg" aria-label="Local reference image"><div id="position"></div><button id="remove-image" hidden>Remove image</button></details>';
  const find = (q) => el.querySelector(q);
  const tool = find("select"),
    label = find("#caption-input"),
    undo = find("#undo-mark"),
    clear = find("#clear-mark"),
    msg = find("#art-status"),
    input = find("[type=file]"),
    remove = find("#remove-image");
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  c.width = frame.width;
  c.height = frame.height;
  c.setAttribute("aria-label", "Touch or drag to mark this image");
  find("#art").append(c);
  const marks = [],
    unit = Math.max(1, Math.min(c.width, c.height) / 270);
  let drag,
    overlay,
    sequence = 0;
  const settings = [50, 100, 0, 0];
  function draw() {
    generation++; if(preview.childNodes.length){preview.replaceChildren();msg.textContent=""}
    ctx.drawImage(frame, 0, 0);
    undo.disabled = clear.disabled = !marks.length;
    if (overlay) {
      ctx.save();
      ctx.globalAlpha = settings[0] / 100;
      const scale = (settings[1] / 100) * Math.min(c.width / overlay.width, c.height / overlay.height);
      const w = overlay.width * scale,
        h = overlay.height * scale;
      ctx.drawImage(
        overlay,
        (c.width - w) / 2 + (settings[2] * c.width) / 100,
        (c.height - h) / 2 + (settings[3] * c.height) / 100,
        w,
        h,
      );
      ctx.restore();
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.font = "bold " + Math.round(13 * unit) + "px sans-serif";
    for (const { mode, text, points } of marks) {
      let [x, y] = points[0];
      ctx.lineWidth = 2.4 * unit;
      ctx.strokeStyle = "#68ffe6";
      ctx.fillStyle = "#ffcf68";
      ctx.beginPath();
      if (mode === "Pen") {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 0.2, y);
        for (const p of points) ctx.lineTo(...p);
        ctx.stroke();
      } else if (mode === "Text") {
        const w = Math.min(c.width, ctx.measureText(text).width + 10 * unit);
        x = Math.max(0, Math.min(x, c.width - w));
        y = Math.min(c.height - 20 * unit, y);
        ctx.fillStyle = "#091524ec";
        ctx.fillRect(x, y, w, 20 * unit);
        ctx.fillStyle = "#f3f8fa";
        ctx.fillText(text, x + 5 * unit, y + 14 * unit, w - 10 * unit);
      } else if (mode === "Pain spot") {
        const r = 29 * unit,
          g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "#fff3bf");
        g.addColorStop(0.35, "#ff3c21de");
        g.addColorStop(1, "#ec121200");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      } else {
        if (mode === "Pin") {
          ctx.moveTo(x, y);
          ctx.lineTo(x, y - 18 * unit);
          ctx.stroke();
          y -= 19 * unit;
        }
        ctx.arc(x, y, (mode === "Pin" ? 5 : 19) * unit, 0, 2 * Math.PI);
        if (mode === "Pin") ctx.fill();
        else ctx.stroke();
      }
    }
  }
  const point = (e) => {
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };
  tool.onchange = () => {
    label.hidden = tool.value !== "Text";
    if (!label.hidden) label.focus();
  };
  c.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    msg.textContent = "";
    if (tool.value === "Text" && !label.value.trim()) {
      msg.textContent = "Enter your label first.";
      label.focus();
      return;
    }
    if (marks.length >= 200) {
      msg.textContent = "Export or clear this frame before adding more marks.";
      return;
    }
    c.setPointerCapture(e.pointerId);
    drag = { mode: tool.value, text: label.value.trim(), points: [point(e)] };
    marks.push(drag);
    draw();
  };
  c.onpointermove = (e) => {
    if (!e.isPrimary || !drag || drag.mode !== "Pen" || drag.points.length > 4000) return;
    drag.points.push(point(e));
    draw();
  };
  c.onlostpointercapture = () => (drag = null);
  undo.onclick = () => {
    marks.pop();
    draw();
  };
  clear.onclick = () => {
    if (clear.textContent === "Clear marks") {
      clear.textContent = "Confirm clear";
      return;
    }
    marks.length = 0;
    clear.textContent = "Clear marks";
    draw();
  };
  const position = find("#position");
  ["Image opacity", "Image size", "Horizontal shift", "Vertical shift"].forEach((k, i) => {
    const l = document.createElement("label"),
      r = document.createElement("input");
    r.type = "range";
    r.min = [0, 10, -100, -100][i];
    r.max = i === 1 ? 300 : 100;
    r.value = settings[i];
    r.oninput = () => {
      settings[i] = +r.value;
      draw();
    };
    l.append(k, r);
    position.append(l);
  });
  position.hidden = true;
  remove.onclick = () => {
    sequence++;
    overlay = null;
    input.value = "";
    remove.hidden = position.hidden = true;
    draw();
  };
  input.onchange = async () => {
    const file = input.files[0],
      ticket = ++sequence;
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 8000000) {
      msg.textContent = "Choose a PNG or JPEG under 8 MB.";
      return;
    }
    const uri = URL.createObjectURL(file);
    try {
      const im = new Image();
      im.src = uri;
      await im.decode();
      if (ticket !== sequence) return;
      if (im.width * im.height > 20000000) throw Error();
      overlay = im;
      remove.hidden = position.hidden = false;
      msg.textContent = "Image added. Export includes this overlay.";
      draw();
    } catch {
      msg.textContent = "Cannot open image. Try a smaller PNG or JPEG.";
    } finally {
      URL.revokeObjectURL(uri);
    }
  };
  // Review the rendered page before exporting. No external request or implicit sharing.
  let generation=0;
  const preview=document.createElement("div");
  find("#export-png").after(preview);
  find("#export-png").onclick = () => {
    const sheet=document.createElement("canvas");
    sheet.width=Math.max(660,c.width);
    const px=Math.min(30,Math.floor(sheet.width/46));
    const credit=[
      "Strata · Adapted atlas image · educational use",
      "Z-Anatomy · G. Kervyn, M. Zielinski and contributors",
      "creativecommons.org/licenses/by-sa/4.0/",
      "Open Anatomy 3D · BodyParts3D © DBCLS · HuBMAP",
      "Human Reference Atlas · OrganUI · CC BY 4.0",
      "creativecommons.org/licenses/by/4.0/ · MakeHuman CC0",
      "Credits refer to atlas sources, not user overlays."
    ];
    sheet.height=c.height+Math.ceil((credit.length+1)*1.4*px);
    const pen=sheet.getContext("2d");
    if(!pen){msg.textContent="Image is too large to export. Close other views and try again.";return}
    pen.fillStyle="#10151d";pen.fillRect(0,0,sheet.width,sheet.height);
    pen.drawImage(c,(sheet.width-c.width)/2,0);
    pen.fillStyle="#edf4f7";pen.font=px+"px system-ui";
    credit.forEach((line,i)=>pen.fillText(line,px,c.height+(i+1.2)*1.4*px,sheet.width-2*px));
    preview.replaceChildren();
    const stamp=++generation;
    sheet.toBlob(blob=>{
      if(!blob||stamp!==generation||!el.isConnected){if(!blob)msg.textContent="Could not create this image.";return}
      const image=new Image();
      image.alt="Export preview of the annotated anatomy with credits";
      image.style.cssText="display:block;width:100%;height:auto;-webkit-touch-callout:default;user-select:auto";
      const reader=new FileReader();
      reader.onload=()=>{
        if(stamp!==generation||!el.isConnected)return;
        image.src=reader.result;
        preview.replaceChildren(image);
        const action=(name,run)=>{
          const button=document.createElement("button");button.textContent=name;
          button.onclick=run;preview.append(button);
        };
        const file=new File([blob],"Strata-study.png",{type:"image/png"});
        if(navigator.share&&navigator.canShare?.({files:[file]})){
          action("Share or save PNG",async()=>{
            try{await navigator.share({files:[file]});msg.textContent="Share sheet closed."}
            catch(e){msg.textContent=e.name==="AbortError"?"Sharing cancelled.":"Could not open sharing. The preview is still available."}
          });
        }
        if(navigator.clipboard?.write&&window.ClipboardItem){
          action("Copy PNG",async()=>{
            try{await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);msg.textContent="Image copied."}
            catch{msg.textContent="Copy unavailable. Touch and hold the preview to see available options."}
          });
        }
        action("Close preview",()=>{preview.replaceChildren();msg.textContent="";find("#export-png").focus()});
        msg.textContent=(overlay?"Includes your reference image. ":"")+"Review the image before sharing. Touch and hold the preview for available options.";
        image.scrollIntoView({block:"nearest"});
      };
      reader.onerror=()=>{msg.textContent="Could not display this image."};
      reader.readAsDataURL(blob);
    });
  };
  draw();
}
