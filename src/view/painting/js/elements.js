export function modal(options){
    let { modalId, triggerId } = options;
    let btnOpenModal = document.getElementById(triggerId);
    let modalElem = document.getElementById(modalId);

    btnOpenModal?.addEventListener("click", open);

    function open(){
        modalElem.classList.toggle("hidden", false);

        let abort = new AbortController();
        
        abort.signal.addEventListener("abort", close);

        window.addEventListener("mousedown", function(){
            if (btnOpenModal.contains(event.target) || modalElem.contains(event.target)){
                return;
            }
            abort.abort();
        }, { signal:abort.signal });
    }
    function close(){
        modalElem.classList.toggle("hidden", true);
    }
    return Object.assign(modalElem, { open, close });
}
    


let tab = document.querySelector(".tab");
let nav = tab?.querySelector(".tab-nav");
let navItems = nav?.querySelectorAll(".tab-nav-item");
navItems?.forEach((navItem)=>{
    navItem.onclick = ()=>{
        nav.querySelector(".tab-nav-item.active")?.classList.remove("active");
        tab.querySelector(".tab-items .tab-select.active")?.classList.remove("active");

        navItem.classList.add("active");
        let tabPane = document.getElementById(navItem.dataset.pageId);
        tabPane?.classList.add("active");
    }
});


export async function pagination(options){
    let { id, data, empty, _index=0, limit=5, offset, search, element } = options;
    let start, end, numberPages;

    let carouselElem = document.querySelector(id);

    let pages = document.createElement("div");
    pages.className = "list-pattern";

    let btnNext = document.createElement("span");
    btnNext.className = "material-icons";
    btnNext.innerText = "arrow_right";
    btnNext.addEventListener("click", next);
    
    let btnPrevious = document.createElement("span");
    btnPrevious.className = "material-icons";
    btnPrevious.innerText = "arrow_left";
    btnPrevious.addEventListener("click", previous);
    
    let controlPageList = document.createElement("div");
    controlPageList.className = "carousel-list-index";
    
    let control = document.createElement("div");
    control.className = "carousel-pages";
    control.append(btnPrevious);
    control.append(controlPageList);
    control.append(btnNext);
    
    changeIndex(_index);

    function next(e){
        if(_index >= numberPages-1)  return; 
        changeIndex(_index+1);
    }
    function previous(){
        if(_index <= 0) return;
        changeIndex(_index-1);
    }

    function createBtnIndex(i){
        let btnIndex = document.createElement("span");
        btnIndex.className = "btn-carousel";
        
        if(_index == i){
            btnIndex.classList.add("active");
        }
        
        btnIndex.dataset.index = i;
        btnIndex.addEventListener("click", function(e){
            changeIndex(i);
        });
        return btnIndex;
    }

    async function changeIndex(index){
        if(!!search)
            data = await search(index, limit);
            
        numberPages = Math.ceil(data.dataLength/limit);

        btnNext.classList.toggle("disabled", _index >= numberPages-1);
        btnPrevious.classList.toggle("disabled", _index <= 0);

        control.querySelector('.btn-carousel.active')?.classList.remove('active');
        control.querySelector(`.btn-carousel[data-_index="${_index}"]`)?.classList.add("active");
        if(numberPages > 0){
            _index = index;

            controlPageList.innerHTML = "";
            carouselElem.append(pages);
            carouselElem.append(control);

            let limitPages = Math.min(5, numberPages);

            start =  Math.max((index-parseInt(limitPages/2)), 0);
            end = Math.min(start + limitPages, numberPages);

            for(let i = start; i < end; i++ ){
                controlPageList.append(createBtnIndex(i));
            }
        }else{
            _index = 0;
            pages.append(empty());
        }

        pages.innerHTML = "";
        
        for(let i = 0; i < Math.min(limit, data.data.length); i++ ){
            if(!data.data[i].type)data.data[i].type = "repository";
            pages.append(element.call(pages, data.data[i]));
        }
    }
    return {
        update: ()=> changeIndex(_index)
    }
}



export async function select(options){
    const { id, groups } = options;

    const selectDrop = document.getElementById(id);
    // selectDrop.dataset.type="select";
    const dropdownMenu = selectDrop.querySelector(".dropdown-menu");
    let dataValue;

    groups.map(async ({name, style, search, keyValue, onchange, header, optionElem})=>{
        const groupElem = document.createElement("div");
        groupElem.className = "dropdown-group";
        groupElem.dataset.group = name;
        if(!!style) groupElem.dataset.style = style;
        dropdownMenu.append(groupElem);

        if(!!header){
            const groupHeader = document.createElement("div");
            groupHeader.className = "dropdown-group-header";
            groupHeader.append(header());
            groupElem.append(groupHeader);
        }

        const groupContent = document.createElement("div");
        groupContent.className = "dropdown-group-content";
        groupElem.append(groupContent);


        let raw = await search();
        raw.data.forEach(data=>{
            const dropdownItem = document.createElement("div");
            dropdownItem.className = "dropdown-option";
            dropdownItem.dataset.value = data[keyValue];
            dropdownItem.append(optionElem(data));
            dropdownItem.onclick = ()=>{
                onchange(data);
                value(name, data[keyValue]);
            };
            groupContent.append(dropdownItem);
        });

        if(!dataValue){
            value(name, raw.data[0][keyValue]);
        }
    });
    

    function value(group, val){
        const groupElem = selectDrop.querySelector(!group ? `.dropdown-group` : `[data-group="${group}"]`);
        const option = groupElem.querySelector(`.dropdown-option[data-value="${val}"]`);
        if(!option){
            return;
        }
        
        dataValue = val;

        dropdownMenu.querySelector(`.dropdown-option.active`)?.classList.toggle("active", false);
        option?.classList.toggle("active", true);

        const valueLabel = selectDrop.querySelector(".dropdown-label");
        valueLabel.innerHTML = "";
        for(let i = 0; i < option?.children.length; i++){
            valueLabel.append(option.children[i].cloneNode(true));
        }
    }

    const select = {
        value
    };

    return select;
}