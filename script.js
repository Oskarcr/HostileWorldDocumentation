const LANGUAGE = "english";

const body = /**@type {HTMLBodyElement} */(document.querySelector("body"));
const entitiesContainer = /**@type {HTMLDivElement} */(document.getElementById("entities-container"));
const excludedContainer = /**@type {HTMLDivElement} */(document.getElementById("excluded-container"));
const addonRules = /**@type {HTMLDivElement} */(document.getElementById("addon-rules"));

function createNativeBox() {
    const box = document.createElement("div");
    box.className = "minecraft-native-box";
    return box;
}

/**
 * 
 * @param {string} id 
 * @param {HostileWorldEntityDefinition} entityDef
 * @param {HTMLDivElement} container
 */
function createBox(id, entityDef, container) {
    const template = /**@type {HTMLTemplateElement} */(document.getElementById("box-template"));
    
    const clone = /**@type {HTMLDivElement} */(template.content.cloneNode(true));

    const img = /**@type {HTMLImageElement} */(clone.querySelector(".hostileworld-entity-icon"));
    img.src = "entity_faces/" + id + ".png";

    const dataTitle = /**@type {HTMLImageElement} */(clone.querySelector(".hostileworld-data-title"));
    dataTitle.innerText = entityDef.entities[LANGUAGE].join(", ");

    const dataDescription = /**@type {HTMLDivElement} */(clone.querySelector(".hostileworld-data-description"));
    dataDescription.innerText = entityDef.description[LANGUAGE] + ".";

    container.insertBefore(clone, null);

    return clone;
}

function setPrintConfig() {
    const height = document.documentElement.scrollHeight;
    const width = document.documentElement.scrollWidth;

    const style = document.createElement("style");
    style.textContent = `
        @page {
            size: ${width}px ${height}px;
            margin: 0;
        }

        @media print {
            html, body {
                width: ${width}px;
                height: ${height}px;
                margin: 0;
                padding: 0;
            }
        }
    `;

    document.head.appendChild(style);
}

async function main() {   
    const response = await fetch("data.json");
    
    /**@type {HostileWorldData} */
    const data = await response.json();

    function getSingle(name = "") {
        return data.single[name][LANGUAGE];
    }

    {
        const ids = Object.keys(data.modified).sort();
        for(const id of ids) {
            createBox(id, data.modified[id], entitiesContainer);
        }
    }

    {
        const ids = Object.keys(data.excluded).sort();
        for(const id of ids) {
            createBox(id, data.excluded[id], excludedContainer);
        }
    }
    

    for(const rule of data.rules[LANGUAGE]) {
        const box = createNativeBox();
        box.innerText = rule + ".";
        addonRules.insertBefore(box, null);
    }

    const singleElements = /**@type {HTMLElement[]}*/(
        [...document.querySelectorAll("*[data-single]")]
    );

    for(const singleElement of singleElements) {
        const singleName = singleElement.getAttribute("data-single");
        if(!singleName) continue;
        singleElement.innerText = getSingle(singleName);
    }
 
    const versionEl = /** @type {HTMLElement} */ (document.querySelector("*[data-version]"));
    const prev = /**@type {HTMLElement} */ (versionEl.previousElementSibling);
    versionEl.innerText = data.version;
    prev.style.height = "30px";

    setPrintConfig();
}

main();

