import { app } from "./app.js"
import { modal, pagination, select } from "./elements.js"


let history;

const toolbar = {
    "drawing": [
        {
            name:"enable-pattern",
            value: ()=>{ return app.drawingSettingsVM.isPatternEnable(); },
            label:"Pattern",
            type:"checkbox",
            icon: "texture",
            action: function(value){
                app.drawingSettingsVM.setEnablePattern(value);
            }
        },
        {
            name:"solid-color",
            value: ()=>{ return app.drawingSettingsVM.isSolidColor(); },
            label:"Solid Color",
            type:"checkbox",
            icon: "format_color_fill",
            action: function(value){
                app.drawingSettingsVM.setSolidColor(value);
            }
        },
        {
            name:"size",
            value: ()=>{ return app.drawingSettingsVM.getSize(); },
            label:"Thinkeness",
            type:"number",
            unit:"px",
            min: 1, max:64,
            action: function(value){
                app.drawingSettingsVM.setSize(parseInt(value));
            }
        },
        {
            name:"hardness",
            value: ()=>{ return app.drawingSettingsVM.getHardness()*100.0; },
            label:"Hardness",
            type:"number",
            min: 0, max:100,
            unit:"%",
            action: function(value){
                app.drawingSettingsVM.setHardness(parseFloat(value) / 100.0);
            }
        }
    ],
    "tracking":[
        {
            name:"pixel-perfect",
            value: ()=>{ return app.drawingSettingsVM.getPixelPerfect(); },
            label:"Pixel Perfect",
            type:"checkbox",
            icon:"line_curve",
            action: function(value){
                app.drawingSettingsVM.setPixelPerfect(value);
            }
        },
        {
            name:"spacing",
            value: ()=>{ return app.drawingSettingsVM.getSpacing(); },
            label:"Spacing",
            type:"number",
            unit:"px",
            min: 0, max:100,
            action: function(value){
                app.drawingSettingsVM.setSpacing(parseInt(value));
            }
        },
        {
            name:"stabilizer",
            value: ()=>{ return app.drawingSettingsVM.getStabilizer(); },
            label:"Stabilizer",
            type:"number",
            unit:"%",
            min: 0, max:100,
            action: function(value){
                app.drawingSettingsVM.setStabilizer(parseFloat(value) / 100.0);
            }
        },
    ],
    "shape": [
        {
            name:"fill",
            value: ()=>{ return  app.shapeSettingsVM.getFillMode(); },
            label:"Fill",
            type:"checkbox",
            icon:"colors",
            action: function(value){
                app.shapeSettingsVM.setFillMode(value);
            }
        },
    ],
    "symmetry": [
        {
            name:"mirror-x",
            value: ()=>{ return app.symmetrySettingsVM.getMirrorX(); },
            label:"Mirror X",
            type:"checkbox",
            icon:"flip",
            action: function(value){
                app.symmetrySettingsVM.setMirrorX(value);
            }
        },
        {
            name:"mirror-y",
            value: ()=>{ return app.symmetrySettingsVM.getMirrorY(); },
            label:"Mirror Y",
            type:"checkbox",
            icon:"flip",
            action: function(value){
                app.symmetrySettingsVM.setMirrorY(value);
            }
        },
        {
            name:"tiling-x",
            value: ()=>{ return app.symmetrySettingsVM.isTilingX(); },
            label:"Tiling X",
            type:"checkbox",
            icon:"add_column_right",
            action: function(value){
                app.symmetrySettingsVM.enabledTilingX(value);
            }
        },
        {
            name:"tiling-y",
            value: ()=>{ return app.symmetrySettingsVM.isTilingY(); },
            label:"Tiling Y",
            type:"checkbox",
            icon:"add_row_below",
            action: function(value){
                app.symmetrySettingsVM.enabledTilingY(value);
            }
        },
    ],

};

const toolList = {
    "brush":{
        icon: "../../../src/resource/img/pencil.png",
        toolbar:["drawing", "tracking", "symmetry"],
        onchange: ()=>{
            onUpdateBrush();
        }
    },
    "eraser":{
        icon: "../../../src/resource/img/eraser.png",
        toolbar:["drawing", "tracking", "symmetry"],
        onchange: ()=>{}
    },
    "dropper":{
        icon: "../../../src/resource/img/dropper.png",
        toolbar:["dropper"],
        onchange: ()=>{}
    },
    "bucket":{
        icon: "../../../src/resource/img/bucket.png",
        toolbar:["drawing", "tracking", "symmetry"],
        onchange: ()=>{}
    },
    "line":{
        icon: "../../../src/resource/img/line.png",
        toolbar:["drawing", "symmetry"],
        onchange: ()=>{}
    },
    "square":{
        icon: "../../../src/resource/img/square.png",
        toolbar:["drawing", "shape", "symmetry"],
        onchange: ()=>{}
    },
    "circle":{
        icon: "../../../src/resource/img/circle.png",
        toolbar:["drawing", "shape", "symmetry"],
        onchange: ()=>{}
    },
    "select":{
        icon: "../../../src/resource/img/select.png",
        toolbar:["symmetry"],
        onchange: ()=>{
            createFloatingToolbar();
        }
    }
};
export async function buildPaneToolBar(){
    app.drawingSettingsVM.registerEvent("brush", onUpdateBrush);

    buildModalBrush();
    buildToolbar();

    onUpdateBrush();
    
    const btnUndo = document.querySelector("#undo");
    btnUndo.addEventListener("click", function(e){
        history.undo();
    });

    const btnRedo = document.querySelector("#redo");
    btnRedo.addEventListener("click", function(e){
        history.redo();
    });
}

async function buildToolbar(){
    const paneTool = document.querySelector("#pane-tool");
    const toolbarList = paneTool.querySelectorAll(".tool");
    toolbarList.forEach((e)=>{
        const onChangeTool = ()=>{
            const tool = toolList[e.dataset.tool];

            createToolOption(tool.toolbar);

            app.paneToolViewModel.setPressedTool(e.dataset.tool);

            paneTool.querySelector(".tool.active")?.classList.toggle("active", false);
            e.classList.toggle("active", true);

            tool.onchange();
        };

        e.onclick = onChangeTool;

        if(app.paneToolViewModel.getTool() == e.dataset.tool){
            e.classList.toggle("active", true);
            onChangeTool();
        }
    });
}

async function buildModalBrush(){
    const brush = app.drawingSettingsVM.getBrush();
    console.log(brush)
    let patternRepository = await PatternRepository();
    
    var modalBrush = modal({modalId: "modal-brush", triggerId: "btn-modal-brush"});
    
    let selShape = select({
        id:"shape",
        groups: [
            {
                name: "system-shapes",
                keyValue:"value",
                onchange: (data)=>{
                    app.drawingSettingsVM.setShape(data.value);
                },
                search: async(index,limit)=>{
                    return {
                        data:[{
                            value: "square",
                            icon: "brush_tip_square.png",
                        },
                        {
                            value: "circle",
                            icon: "brush_tip_circle.png",
                        },
                        {
                            value: "line",
                            icon: "brush_tip_line.png",
                        }],
                        size: 3
                    };
                },
                header: ()=>{
                    let title = document.createElement("span");
                    title.innerText = "Geometric";
                    title.className = "title";

                    return title; 
                },
                optionElem:(data)=>{
                    let brushPattern = document.createElement("div");
                    brushPattern.className = "brush-pattern";
                    let brushView = document.createElement("img");
                    brushView.className = "material-symbols-outlined";
                    brushView.src = "./../../resource/img/" + data.icon;
                    brushPattern.append(brushView);


                    return brushPattern;
                }
            },
            {
                name: "shape-list", 
                keyValue:"id",
                onchange: (data)=>{
                    const patternPtr = app.malloc(data.buffer);
                    const size = data.buffer.byteLength/4;
                    app.drawingSettingsVM.setCustomShape(patternPtr, size, data.width);
                },
                search: async(index,limit)=>{
                    return {
                        data:await patternRepository.getAll(index*limit, limit),
                        size: await patternRepository.getSize()
                    }
                },
                header: ()=>{
                    let title = document.createElement("span");
                    title.innerText = "Custom Shape";
                    title.className = "title";

                    return title; 
                },
                optionElem:(data)=>{
                    return canvasBrushPattern({ data: data, canvasWidth: 24, canvasHeight: 24  });
                },
            }
        ]
    });

    let selPattern = select({
        id:"pattern",
        groups: [
            {
                name:"system-patterns",
                // style:"list",
                onchange: (data)=>{
                    // app.drawingSettingsVM.setShape(data.value);
                },
                search: async(index,limit)=>{
                    console.log(brush.pattern)
                    return {
                        data:[
                        {
                            value: 0,
                            icon: "block",
                        },
                        {
                            value: 1,
                            icon: "format_paint",
                        },
                    ],
                        size: 2
                    }
                },
                keyValue:"value",
                optionElem:(data)=>{
                    let brushPattern = document.createElement("div");
                    brushPattern.className = "brush-pattern";

                    let brushView = document.createElement("span");
                    brushView.className = "material-symbols-outlined";
                    brushView.innerText = data.icon;
                    brushPattern.append(brushView);

                    return brushPattern;
                },
            },
            {
                name:"pattern-list",
                keyValue:"id",
                search: async(index,limit)=>{
                    return {
                        data:await patternRepository.getAll(index*limit, limit),
                        size: await patternRepository.getSize()
                    }
                },
                onchange: (data)=>{
                    const patternPtr = app.malloc(data.buffer);
                    const size = data.buffer.byteLength/4;
                    app.drawingSettingsVM.setPattern(patternPtr, size, data.width);
                },
                header: ()=>{
                    let title = document.createElement("span");
                    title.innerText = "Custom Pattern";
                    title.className = "title";

                    return title; 
                },
                optionElem:(data)=>{
                    console.log(data)
                    return canvasBrushPattern({ data: data, canvasWidth: 24, canvasHeight: 24  });
                },
            }
        ]
    });

    let selFill = select({
        id:"fill-mode",
        groups: [
            {
                name:"fill-mode",
                style:"list",
                search: async(index,limit)=>{
                    return {
                        data:[{
                            value: 0,
                            text: "Solid Color",
                        },
                        {
                            value: 1,
                            text: "Stamp",
                        },
                        {
                            value: 2,
                            text: "Preserve Alpha",
                        }],
                        size: 3
                    }
                },
                keyValue:"value",
                onchange: (data)=>{
                    app.drawingSettingsVM.setFillMode(data.value);
                },
                optionElem:(data)=>{
                    let valueElement = document.createElement("div");
                    valueElement = document.createElement("span");
                    valueElement.className = "option-label";
                    valueElement.innerText = data.text;

                    return valueElement;
                },
            }
        ]
    });
    let selAlign = select({
        id:"align-mode",
        groups: [
            {
                name:"align-mode",
                style:"list",
                search: async(index,limit)=>{
                    return {
                        data:[{
                            value: 0,
                            text: "Align to Local",
                        },
                        {
                            value: 1,
                            text: "Align to Source",
                        }],
                        size: 2
                    }
                },
                keyValue:"value",
                onchange: (data)=>{
                    app.drawingSettingsVM.setAlignMode(data.value);
                },
                optionElem:(data)=>{
                    let valueElement = document.createElement("div");
                    valueElement = document.createElement("span");
                    valueElement.className = "option-label";
                    valueElement.innerText = data.text;

                    return valueElement;
                },
            }
        ]
    });
    (await selFill).value("fill-mode", brush.fillMode);
    (await selAlign).value("align-mode", brush.alignMode);
    // (await selAlign).value(brush.alignMode);
}


function createFloatingToolbar() {
    document.querySelector(".floating-toolbar")?.remove();
    let toolbar = document.createElement("div");
    toolbar.className = "floating-toolbar";

    const grip = document.createElement("div");
    grip.className = "grip";

    const gripIcon = document.createElement("span");
    gripIcon.className = "material-symbols-outlined";
    gripIcon.textContent = "drag_indicator";

    grip.appendChild(gripIcon);

    const content = document.createElement("div");
    content.className = "floating-toolbar-content";

    const buttons = [
        {
            id: "resize",
            icon: "crop",
            label: "Cortar",
            eventClick: function(){
                toolbar.querySelectorAll("button")
                        .forEach((e)=> e.classList.remove("active"));
                this.classList.add("active");
            }
        },
        {
            id: "copy",
            icon: "content_copy",
            label: "Copiar",
        },
        {
            id: "paste",
            icon: "content_paste",
            label: "Colar",
        },
        {
            id: "tile-brush",
            icon: "brush",
            label: "Pincel",
            eventClick: function(){
            }
        }
    ];

    buttons.forEach(addTool);

    toolbar.appendChild(grip);
    toolbar.appendChild(content);

    document.querySelector("#drawing-area").appendChild(toolbar);
    function addTool({ id, icon, label, eventClick }) {
        const btn = document.createElement("button");

        btn.id = id;
        btn.classList.add("select-tool");
        btn.addEventListener("click", eventClick);
        btn.addEventListener("touchstart", eventClick);

        const span = document.createElement("span");
        span.className = "material-symbols-outlined";
        span.textContent = icon;

        btn.appendChild(span);
        btn.append(label);

        content.appendChild(btn);
    }
}
function createToolOption(toolOptions) {
    const contentToolOptions = document.querySelector("#tool-options");
    contentToolOptions.innerHTML = "";
    
    let toolbarElem = document.createElement("div");
    toolbarElem.className = "tool-options";
    toolOptions.forEach((settings)=>{
        toolbar[settings].forEach(addTool);
    });
    
    contentToolOptions.appendChild(toolbarElem);
    
    function addTool({ id, name, icon, label, action, type, min, max, value, unit }) {
        let inputGroup = document.createElement("div");
        inputGroup.className = "input-group";
        
        let inputLabel = document.createElement("span");
        inputLabel.className = "input-label";
        inputLabel.innerText = label;
        
        const input = document.createElement("input");
        input.type = type;
        input.id = name;
        input.name = name;
        input.onchange = (e)=>{
            action((input.type=="checkbox") ? input.checked : input.value);
        };
        input.input = (e)=>{
            action(input.value);
        };

        if(type == "number" || type == "range"){
            input.value = value();
            input.min = min;
            input.max = max;
                
            let labelUnit = document.createElement("span");
            labelUnit.className = "input-label";
            labelUnit.innerText = unit;
            
            inputGroup.appendChild(inputLabel);
            inputGroup.appendChild(input);
            inputGroup.appendChild(labelUnit);
        }
        
        if(type == "checkbox"){
            input.checked = value();

            let elemIcon = document.createElement("span");
            elemIcon.className = "material-symbols-outlined";
            elemIcon.innerText = icon;

            let labelCheckbox = document.createElement("label");
            labelCheckbox.className = "btn-choice";
            labelCheckbox.for = name;


            labelCheckbox.appendChild(elemIcon);
            labelCheckbox.appendChild(input);
            labelCheckbox.appendChild(inputLabel);
            inputGroup.appendChild(labelCheckbox);
        }


        toolbarElem.append(inputGroup);
    }
}


function canvasBrushPattern(options){
    const { data, canvasWidth = 24, canvasHeight = 24 } = options;
    const repeat = {x: 1, y: 1};
    const transform = fitContent({x: data.width, y: data.height}, {x: canvasWidth, y: canvasHeight}, repeat);

    let buffer = [];
    for(let i = 0; i < data.buffer.byteLength; i+=4){
        buffer[i]   = data.buffer[i+1];
        buffer[i+1] = data.buffer[i+2]; 
        buffer[i+2] = data.buffer[i+3];
        buffer[i+3] = data.buffer[i];
    }
    
    const imgData = new ImageData(new Uint8ClampedArray(buffer), data.width,data.height);

    let offPattern = document.createElement("canvas");
    offPattern.width = data.width;
    offPattern.height = data.height;
    offPattern.imageSmoothingEnabled = false;
    const offContext = offPattern.getContext("2d");
    offContext.putImageData(imgData, 0, 0);

    const imagem = offPattern.toDataURL("image/png");
    let canvasPattern = document.createElement("img");
    canvasPattern.src = imagem;
    canvasPattern.width = transform.resized.x;
    canvasPattern.height = transform.resized.y;
    canvasPattern.style.imageRendering = "pixelated";


    let brushPattern = document.createElement("div");
    brushPattern.className = "brush-pattern fill-pattern";

    brushPattern.append(canvasPattern);

    return brushPattern;
}


function brushPreviewRender(canvas){
    const gl = canvas.getContext("webgl2");

    const vs = `#version 300 es
    in vec2 pos;
    out vec2 uv;

    void main() {
        uv = pos * 0.5 + 0.5;
        uv = vec2(uv.x, 1.0 - uv.y);
        gl_Position = vec4(pos, 0.0, 1.0);
    }`;
    const fs = `#version 300 es
        precision highp float;
        uniform sampler2D texPattern;
        uniform sampler2D texShape;
        in vec2 uv;
        in vec2 pixel;
        
        uniform vec2 resolution;
        uniform vec2 texPatternSize;
        uniform vec2 texShapeSize;
        uniform vec2 brushSize;
        uniform vec4 color;
        uniform float hardness;
        uniform int alignMode;
        uniform int fillMode;
        uniform int typeBrushTip;
        uniform bool isPatternEnable;
        uniform bool isSolidColor;
        
        out vec4 fragColor;
        
        vec4 getPatternPixel(sampler2D tex, vec2 texSize, float size){
            if(alignMode == 0 || alignMode == 1){ // BRUSHING  // LOCAL
                vec2 origemPattern = (resolution- texSize*size)*0.5;
                vec2 patternUV = fract((uv * resolution - origemPattern)/ (texSize*size));

                return texture(tex, patternUV);
            } else if(alignMode == 2){ // SOURCE
                return texture(tex, fract(uv / texSize));
            }
            return texture(tex, fract(uv / texSize));
        }

        void main(){
            float size = min(resolution.x/texShapeSize.x, resolution.y/texShapeSize.y);
            vec2 origem = (resolution- texShapeSize*size)*0.5;
            vec2 shapeUV = (uv * resolution - origem) / (texShapeSize * size);
            if(shapeUV.x < 0.0 || shapeUV.x >= 1.0 || shapeUV.y < 0.0 || shapeUV.y >= 1.0) {
                discard;
            }

            float shapeMask = texture(texShape, shapeUV).r*hardness;
            
            vec3 c = color.rgb;
            float patternMask = 1.0;
            if(isPatternEnable) {
                vec4 patternPixel;
                if(texPatternSize.x > 0.0 && texPatternSize.y > 0.0 ){
                    patternPixel = getPatternPixel(texPattern, texPatternSize, size);
                } else {
                    shapeMask = 1.0;
                    patternPixel = getPatternPixel(texShape, texShapeSize, size);
                }

                patternMask = patternPixel.r;
                
                if(!isSolidColor) {
                    c = patternPixel.abg;
                }
            } else{
                if(!isSolidColor && typeBrushTip != 0){
                    c = texture(texShape, shapeUV).abg;
                }
            }
            fragColor = vec4(c, shapeMask*patternMask);
        }`;

    function shader(type, src){
        let s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    }
    
    function texture(id, name){
        const tex = gl.createTexture();
        const location = gl.getUniformLocation(prog, name);

        return {
            update: (surface)=>{
                if(!surface.buffer) return;

                gl.activeTexture(gl.TEXTURE0 + id);
                gl.bindTexture(gl.TEXTURE_2D, tex);

                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

            
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    surface.width,
                    surface.height,
                    0,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    surface.buffer
                );
            },
            bind: () => {
                gl.activeTexture(gl.TEXTURE0 + id);
                gl.bindTexture(gl.TEXTURE_2D, tex);

                gl.uniform1i(location, id);
            }
        }
    }
    
    let prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    
    
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1,-1,  1,-1,  -1,1,
        -1,1,   1,-1,   1,1
    ]), gl.STATIC_DRAW);


    
    const loc = gl.getAttribLocation(prog, "pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    gl.viewport(0,0,canvas.width,canvas.height);

    const texShape = texture(0, "texShape");
    const texPattern = texture(1, "texPattern");
    
    const resLocation = gl.getUniformLocation(prog,"resolution");
    const colorLocation = gl.getUniformLocation(prog,"color");
    const hardnessLocation = gl.getUniformLocation(prog,"hardness");
    const fillModeLocation = gl.getUniformLocation(prog,"fillMode");
    const alignModeLocation = gl.getUniformLocation(prog,"alignMode");
    const isSolidColorLocation = gl.getUniformLocation(prog,"isSolidColor");
    const isPatternEnableLocation = gl.getUniformLocation(prog,"isPatternEnable");
    const texPatternSizeLocation = gl.getUniformLocation(prog,"texPatternSize");
    const texShapeSizeLocation = gl.getUniformLocation(prog,"texShapeSize");
    const typeBrushTipLocation = gl.getUniformLocation(prog,"typeBrushTip");

    function draw(obj){
        texShape.bind();
        texShape.update(obj.shape);

        texPattern.bind();
        texPattern.update(obj.pattern);

        gl.uniform2f(resLocation, canvas.width,canvas.height);
        gl.uniform2f(texPatternSizeLocation, obj.pattern.width,obj.pattern.height);
        gl.uniform2f(texShapeSizeLocation, obj.shape.width,obj.shape.height);
        gl.uniform1f(hardnessLocation, obj.hardness/100.0);
        gl.uniform1i(fillModeLocation, obj.fillMode);
        gl.uniform1i(alignModeLocation, obj.alignMode);
        gl.uniform1f(isSolidColorLocation, obj.isSolidColor);
        gl.uniform1f(isPatternEnableLocation, obj.isPatternEnable);
        gl.uniform1i(typeBrushTipLocation, obj.typeBrushTip);

        const a = (obj.color & 0xFF) / 255.0;
        const b = (obj.color>>8 & 0xFF) / 255.0;
        const g = (obj.color>>16 & 0xFF) / 255.0;
        const r = (obj.color>>24 & 0xFF) / 255.0;
        gl.uniform4f(colorLocation, r,g,b,a);
            
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.viewport(0, 0, canvas.width, canvas.height);

        gl.drawArrays(gl.TRIANGLES, 0, 8);
    }
    return {draw};
}
var renderPreview = [];
let listPreviewCanvas = document.querySelectorAll(".brush-pattern-preview canvas");
listPreviewCanvas.forEach((previewCanvas)=>{
    renderPreview.push(brushPreviewRender(previewCanvas));
});

function onUpdateBrush(){
    const brush = app.drawingSettingsVM.getBrush();

    renderPreview.forEach((render)=>{ render.draw(brush); });
}
function fitContent(source, dest, repeat={x:1, y:1}){
    let scale = Math.min(dest.x/repeat.x/source.x, dest.y/repeat.y/source.y);
    let resized = {x: source.x*scale, y: source.y*scale};
    let pan = {
        x: (dest.x - resized.x*repeat.x) / 2,
        y: (dest.y - resized.y*repeat.y) / 2
    }
    return {
        scale,
        resized,
        pan
    }
}

async function PatternRepository(){
    let table = await app.database.table("pattern");

    let pattern = {
        put: async function(id, buffer, width, height, is_system){
            return await table.put({id, buffer, width, height, is_system});
        },
        remove: async function(id){
            const elem = await table.findBy("id", parseInt(id));
            if(elem.is_system)
                throw { source: "[PatternFactory]", description: "Object of System."};

            table.delete(elem.id);
        },
        get: async function(id){
            return await table.getById(parseInt(id));
        },
        getAll: async (index, limit)=>{ return await table.getAll(index*limit, limit); },
        getSize: async ()=>{ return await table.size(); }
    };

    try{
        pattern.put(1, new Uint8Array([154,0,0,0, 255,0,0,0, 90,0,0,0, 255,0,0,0, 154,0,0,0, 154,0,0,0]), 2, 3, true);
        pattern.put(2, new Uint8Array([154,0,255,33, 255,0,255,35, 90,0,255,10, 255,0,255,10, 154,0,255,10, 154,0,255,10]), 2, 3, true);

    } catch(e){
        console.error(e);
    }

    return pattern;
}