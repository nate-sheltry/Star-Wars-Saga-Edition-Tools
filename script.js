import { Stat } from "./stats.js"
import { Skill } from "./skills.js"
import { Enum } from "./utils.js"
import { Class } from './class.js'
import { Age } from './age.js'
import { fillPdf } from "./toPDF.js"
import { Species } from "./species.js"
import { FeatManager } from "./feats.js"
import { STATS, SKILLS, CLASSES, AGE, SPECIES, FEATS, Character } from"./definitions.js"

const points = 30
const increase_map = [
    {value: 15, increase:1},
    {value: 17, increase:1}
]
const AsyncData = {
    Tooltips: {}
}

const skill_class_map = {
    [SKILLS.ACROBATICS]:[CLASSES.JEDI, CLASSES.SCOUNDREL],
    [SKILLS.CLIMB]:[CLASSES.SCOUT, CLASSES.SOLDIER],
    [SKILLS.DECEPTION]:[CLASSES.NOBLE, CLASSES.SCOUNDREL],
    [SKILLS.ENDURANCE]:[CLASSES.JEDI, CLASSES.SCOUT, CLASSES.SOLDIER],
    [SKILLS.GATHER_INFORMATION]:[CLASSES.NOBLE, CLASSES.SCOUNDREL],
    [SKILLS.INITIATIVE]:[...CLASSES],
    [SKILLS.JUMP]:[CLASSES.JEDI,CLASSES.SCOUT,CLASSES.SOLDIER],
    [SKILLS.KNOWLEDGE_B]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.KNOWLEDGE_GL]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.KNOWLEDGE_LS]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.KNOWLEDGE_PS]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.KNOWLEDGE_SS]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.KNOWLEDGE_TACT]: [...CLASSES],
    [SKILLS.KNOWLEDGE_TECH]: [CLASSES.JEDI,CLASSES.NOBLE,CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.MECHANICS]: [CLASSES.JEDI,CLASSES.SCOUNDREL,CLASSES.SCOUT,CLASSES.SOLDIER],
    [SKILLS.PERCEPTION]:[...CLASSES],
    [SKILLS.PERSUASION]:[CLASSES.NOBLE,CLASSES.SCOUNDREL],
    [SKILLS.PILOT]:[...CLASSES],
    [SKILLS.RIDE]: [CLASSES.NOBLE, CLASSES.SCOUT],
    [SKILLS.STEALTH]: [CLASSES.SCOUNDREL,CLASSES.SCOUT],
    [SKILLS.SURVIVAL]:[CLASSES.SCOUT],
    [SKILLS.SWIM]:[CLASSES.SCOUT,CLASSES.SOLDIER],
    [SKILLS.TREAT_INJURY]:[CLASSES.NOBLE, CLASSES.SOLDIER],
    [SKILLS.USE_COMPUTER]:[CLASSES.NOBLE,CLASSES.SCOUNDREL, CLASSES.SOLDIER],
    [SKILLS.USE_THE_FORCE]:[],
}
const skill_stat_map = {
    [SKILLS.ACROBATICS]:STATS.DEXTERITY,
    [SKILLS.CLIMB]:STATS.STRENGTH,
    [SKILLS.DECEPTION]:STATS.CHARISMA,
    [SKILLS.ENDURANCE]:STATS.CONSTITUTION,
    [SKILLS.GATHER_INFORMATION]:STATS.CHARISMA,
    [SKILLS.INITIATIVE]:STATS.DEXTERITY,
    [SKILLS.JUMP]:STATS.STRENGTH,
    [SKILLS.KNOWLEDGE_B]: STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_GL]:STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_LS]:STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_PS]:STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_SS]:STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_TACT]:STATS.INTELLIGENCE,
    [SKILLS.KNOWLEDGE_TECH]:STATS.INTELLIGENCE,
    [SKILLS.MECHANICS]: STATS.INTELLIGENCE,
    [SKILLS.PERCEPTION]:STATS.WISDOM,
    [SKILLS.PERSUASION]:STATS.CHARISMA,
    [SKILLS.PILOT]:STATS.DEXTERITY,
    [SKILLS.RIDE]: STATS.DEXTERITY,
    [SKILLS.STEALTH]: STATS.DEXTERITY,
    [SKILLS.SURVIVAL]:STATS.WISDOM,
    [SKILLS.SWIM]:STATS.STRENGTH,
    [SKILLS.TREAT_INJURY]:STATS.WISDOM,
    [SKILLS.USE_COMPUTER]:STATS.INTELLIGENCE,
    [SKILLS.USE_THE_FORCE]:STATS.CHARISMA,
}
const defenseElements = document.querySelector(".defense-bonuses").querySelectorAll(".value");
const hpEl = document.querySelector(".hp-container .value");
const charCreator = document.getElementById("character-creator")
Stat.initialize(points, 8, 18, 1, increase_map)
Species.initialize();
Class.initialize(hpEl, [...defenseElements]);
Character.Feats = new FeatManager();
Character.Class = new Class(CLASSES.JEDI);
Character.Species = new Species(SPECIES.NONE);

function addTooltipListeners(el, templates, header, desc, offset={x:0,y:0}){
    el.addEventListener("mouseenter", (e) => {
        document.querySelectorAll(".tooltip").forEach(t => t.remove());
        const tooltip = templates.filter((el, ind, arr) => el.id == "tooltip-container")[0].content.cloneNode(true);
        tooltip.querySelector("h4").textContent = header;
        tooltip.querySelector("p").innerHTML = desc;
        const cont = tooltip.children[0]
        charCreator.appendChild(tooltip);
        const rect = cont.getBoundingClientRect();
        const x = (r => r <= window.innerWidth - rect.width - 10 ? r : (l => l >= 10 ? l : Math.max(10, window.innerWidth - rect.width - 10))(e.clientX - offset.x - rect.width))(e.clientX + 20 + offset.x);
        const y = (a => a >= 10 ? a : Math.max(10, Math.min(e.clientY + 20 + offset.y, window.innerHeight - rect.height - 10)))(e.clientY - offset.y - rect.height);        cont.style.left = `${x}px`
        cont.style.top = `${y}px`;
    })
    el.addEventListener("mouseleave", (e) =>{
        document.querySelectorAll(".tooltip").forEach(t => t.remove());
    })
}

document.addEventListener('DOMContentLoaded', () => {
    const statsContainer = document.querySelector(".stats-section")
    const skillsContainer = document.querySelector(".skills-section")
    const pointsElement = document.querySelector(".total-points")
    const classSelector = document.querySelector("#classes")
    const speciesSelector = document.querySelector("#species")
    const ageSelector = document.querySelector("#ages")
    const genderSelector = document.querySelector("#gender");
    const nameInput = document.querySelector("#name");
    const featList = document.querySelector("#feats-list")
    const featPoints = document.querySelector(".total-feat-points .value")
    const changeFeatsBtn = document.querySelector("#change-feats")
    FeatManager.initialize(featList, featPoints);
    FeatManager.Update();
    Character.Feats.Update();

    SPECIES.forEach(_species => {
        const option = document.createElement("option")
        option.value = _species;
        option.textContent = _species;
        speciesSelector.appendChild(option)
    })
    CLASSES.forEach(_class => {
        const option = document.createElement("option")
        option.value = _class;
        option.textContent = _class;
        classSelector.appendChild(option)
    })
    AGE.forEach(age =>{
        const option = document.createElement("option")
        option.value = age;
        option.textContent = age;
        if(age == AGE.ADULT)
            option.selected = true;
        ageSelector.appendChild(option)
    })
    classSelector.disabled = true;
    classSelector.addEventListener("pointerdown", (e)=>{
        e.preventDefault();
        const indexedClasses = Object.values(CLASSES)
        let currentIndex = indexedClasses.indexOf(Character.Class.classId)

        const clone = templates.filter((el, ind, arr) => el.id == "class_selection")[0]
            .content.cloneNode(true);
        const title = clone.querySelector(".menu-title")
        const left = clone.querySelector(".selector-left-btn")
        const right = clone.querySelector(".selector-right-btn")
        const info = clone.querySelector(".selector-info");
        const exit = clone.querySelector(".selector-exit");
        const confirm = clone.querySelector(".selector-confirm");
        function populateClassInfo(){
            info.innerHTML = "";
            title.textContent = indexedClasses[currentIndex]
            for (let k in Class.ClassData[indexedClasses[currentIndex]]){
                const v = Class.ClassData[indexedClasses[currentIndex]][k]
                const header = document.createElement("h3")
                header.textContent = k;
                const paragraph = document.createElement("p")
                paragraph.textContent = v;
                info.appendChild(header)
                info.appendChild(paragraph)
            }
        }
        populateClassInfo()
        left.addEventListener("click", (e)=>{
            currentIndex -= 1;
            if(currentIndex < 0)
                currentIndex = indexedClasses.length - 1;
            populateClassInfo()
        })
        right.addEventListener("click", (e)=>{
            currentIndex += 1;
            if(currentIndex > indexedClasses.length-1)
                currentIndex = 0;
            populateClassInfo()
        })
        exit.addEventListener("click", (e)=>{
            document.querySelector(".selector-container").remove();
        })
        confirm.addEventListener("click", (e)=>{
            classSelector.value = title.textContent;
            document.querySelector(".selector-container").remove();
            classSelector.dispatchEvent(new Event("change", {bubbles: true}))
        })
        charCreator.appendChild(clone)
    })
    classSelector.addEventListener("change", (e) => {
        Character.Class = new Class(e.target.value);
        SKILLS.forEach(skill => {
            Character.Skills[skill].Update();
        })
        Character.Feats.Update();
        FeatManager.Update();
        Skill.Update();
        Class.UpdateDefenses();
    })
    speciesSelector.disabled = true;
    speciesSelector.addEventListener("pointerdown", (e)=>{
        e.preventDefault();
        const indexedSpecies = Species.WorkingList;
        let currentIndex = indexedSpecies.indexOf(Character.Species.speciesId)

        const clone = templates.filter((el, ind, arr) => el.id == "class_selection")[0]
            .content.cloneNode(true);
        const title = clone.querySelector(".menu-title")
        const left = clone.querySelector(".selector-left-btn")
        const right = clone.querySelector(".selector-right-btn")
        const info = clone.querySelector(".selector-info");
        const exit = clone.querySelector(".selector-exit");
        const confirm = clone.querySelector(".selector-confirm");
        function populateSpeciesInfo(){
            info.innerHTML = "";
            title.textContent = indexedSpecies[currentIndex]
            for (let k in Species.SpeciesInfo[indexedSpecies[currentIndex]]){
                const v = Species.SpeciesInfo[indexedSpecies[currentIndex]][k]
                const header = document.createElement("h3")
                header.textContent = k;
                const paragraph = document.createElement("p")
                paragraph.innerHTML = v.replaceAll("\n","<br>");
                info.appendChild(header)
                info.appendChild(paragraph)
            }
        }
        populateSpeciesInfo()
        left.addEventListener("click", (e)=>{
            currentIndex -= 1;
            if(currentIndex < 0)
                currentIndex = indexedSpecies.length - 1;
            populateSpeciesInfo()
        })
        right.addEventListener("click", (e)=>{
            currentIndex += 1;
            if(currentIndex > indexedSpecies.length-1)
                currentIndex = 0;
            populateSpeciesInfo()
        })
        exit.addEventListener("click", (e)=>{
            document.querySelector(".selector-container").remove();
        })
        confirm.addEventListener("click", (e)=>{
            speciesSelector.value = title.textContent;
            document.querySelector(".selector-container").remove();
            speciesSelector.dispatchEvent(new Event("change", {bubbles: true}))
        })
        charCreator.appendChild(clone)
    })
    speciesSelector.addEventListener("change", (e) => {
        Character.Species = new Species(e.target.value);
        STATS.forEach(stat => {
            Character.Stats[stat].Update();
        })
        Character.Feats.Update();
        FeatManager.Update();
        Skill.Update();
        Class.UpdateDefenses();
    })
    ageSelector.addEventListener("change", (e) => {
        STATS.forEach(stat => {
            Character.Stats[stat].ageBonus = Age[e.target.value][stat]
            Character.Stats[stat].Update()
        })
        Skill.Update();
        Class.UpdateDefenses();
    })
    genderSelector.addEventListener("change", (e) => {
        Character.Gender = e.target.value;
    })
    nameInput.addEventListener("change", (e) => {
        Character.Name = e.target.value;
    })

    changeFeatsBtn.addEventListener("pointerdown", (e)=>{
        e.preventDefault();
        const clone = templates.filter((el, ind, arr) => el.id == "feat_selection")[0]
            .content.cloneNode(true);
        const body = clone.querySelector(".selector-info ul");
        const featPoints = clone.querySelector(".total-feat-points .value");
        featPoints.textContent = FeatManager.computePoints();
        const featButtonContain = clone.querySelector(".feats-view")
        const exit = clone.querySelector(".selector-exit");
        function updateLiItem(li, f){
            if(Character.Feats.getFeats().some(x => x.featId == f.featId)){
                li.classList.add("feat-active");
                li.classList.remove("not-active");
            }
            else if(!f.checkRequirements()){
                li.classList.add("not-active");
                li.classList.remove("feat-active");
            } else {
                li.classList.remove("not-active");
                li.classList.remove("feat-active");
            }
        }
        function unselectFeat(f){
            FeatManager.FeatsSelected -= 1;
            f.unApply();
            Character.Feats.otherFeats = Character.Feats.otherFeats.filter(x => x.featId != f.featId);
            Character.Feats.Update();
            FeatManager.Update();
            Skill.Update();
            Class.UpdateDefenses();
            featPoints.textContent = FeatManager.computePoints();
        }
        Character.Feats.otherFeats.forEach(f => {
            const btn = document.createElement("button")
            btn.classList.add("feat-item")
            btn.textContent = f.featId;
            featButtonContain.appendChild(btn);
            btn.addEventListener("click", (e)=>{
                if(Character.Feats.otherFeats.some(v => v.featId == f.featId)){
                    unselectFeat(f);
                    [...document.querySelector(".selector-info ul").querySelectorAll("li")].forEach(item => updateLiItem(item, FeatManager.FeatData[item.textContent]));
                    btn.remove();                
                }
            });
            addTooltipListeners(btn, templates, f.featId, f.description)
        })
        Object.values(FeatManager.FeatData).forEach(f => {
            const li = document.createElement("li")
            li.textContent = f;
            body.appendChild(li)
            addTooltipListeners(li, templates, f.featId, `${f.description}${f.requirements.length > 0? "<h4>Requirements</h4>" + f.RequirementsString(): ""}`)
            updateLiItem(li, f)
            li.addEventListener("click", (e)=>{
                if(FeatManager.computePoints() > 0 && f.checkRequirements()){
                    FeatManager.FeatsSelected += 1;
                    Character.Feats.otherFeats.push(f);
                    f.apply();
                    const btn = document.createElement("button");
                    btn.classList.add("feat-item");btn.textContent = f.featId;
                    btn.addEventListener("click", (e)=>{
                        if(Character.Feats.otherFeats.some(v => v.featId == f.featId)){
                            unselectFeat(f);
                            [...document.querySelector(".selector-info ul").querySelectorAll("li")].forEach(item => updateLiItem(item, FeatManager.FeatData[item.textContent]));
                            btn.remove();
                        }                    })
                    Character.Feats.Update();
                    FeatManager.Update();
                    Skill.Update();
                    Class.UpdateDefenses();
                    featPoints.textContent = FeatManager.computePoints();
                    featButtonContain.appendChild(btn)
                } else if(Character.Feats.otherFeats.some(v => v.featId == f.featId)){
                    unselectFeat(f);
                    [...featButtonContain.children].forEach(btn => {
                        if(btn.textContent == f.featId)
                            btn.remove();
                    })
                }
                [...li.parentElement.querySelectorAll("li")].forEach(item => updateLiItem(item, FeatManager.FeatData[item.textContent]))
            })
            
        });
        exit.addEventListener("click", (e)=>{
            document.querySelector(".selector-container").remove();
        })
        charCreator.appendChild(clone)
    })

    const templates = [...document.getElementsByTagName("template")]

    STATS.forEach(stat => {
        const clone = templates.filter((el, ind, arr) => el.id == "stat_container")[0]
            .content.cloneNode(true);
        clone.children[0].appendChild(
            templates.filter((el, ind, arr) => el.id == "numeric_controls")[0]
                .content.cloneNode(true)
        );

        clone.querySelector(".stat-name").textContent = stat
        clone.querySelector(".value").textContent = 8
        Character.Stats[stat] = new Stat(8, clone.querySelector(".value"), clone.querySelector(".second-value"))
        Character.Stats[stat].SetupEventListener(-1, 
            clone.querySelector(".stat-minus"),  
            pointsElement.querySelector(".value")
        )
        Character.Stats[stat].SetupEventListener(1, 
            clone.querySelector(".stat-plus"), 
            pointsElement.querySelector(".value")
        )
        
        statsContainer.appendChild(clone)
    })

    Skill.Initialize(document.querySelector(".total-skill-points .value"));

    SKILLS.forEach(skill => {
        const clone = templates.filter((el, ind, arr) => el.id == "skill_container")[0]
            .content.cloneNode(true);

        
        let [name, subname] = [skill,""]
        if (skill.indexOf("(") > -1)
            [name, subname] = [skill.substring(0, skill.indexOf("(")), skill.substring(skill.indexOf("("))]
        
        clone.querySelector(".stat-name").children[0].textContent = name;
        clone.querySelector(".stat-name").children[1].textContent = subname;
        Character.Skills[skill] = new Skill(skill, skill_class_map, skill_stat_map[skill], clone.querySelector(".value"))
        if(skill == SKILLS.USE_THE_FORCE)
            Character.Skills[skill].featList = [FEATS.FORCE_SENSITIVITY]
        clone.children[0].dataset.characterClass = Character.Skills[skill].classList
        clone.children[0].dataset.characterFeats = Character.Skills[skill].featList
        if(!Character.Skills[skill].classList.includes(Character.Class.classId) &&
            !Character.Feats.getFeats().some(v => Character.Skills[skill].featList.includes(v.featId))){
                clone.children[0].classList.add("not-active")
        }
            
        clone.querySelector("input").checked = false;
        Character.Skills[skill].SetupEventListener(clone.querySelector("input"))

        skillsContainer.appendChild(clone);
    })

    document.querySelector("#download").addEventListener("click", (e) =>{
        e.preventDefault();
        if (!Stat.CheckStats()){
            alert("Stats not fully allocated")
            return;
        }
        if (!Skill.CheckSkills()){
            alert("Skills not fully allocated")
            return;
        }
        if (!FeatManager.CheckFeats()){
            alert("Feat have not been fully allocated.")
            return;
        }
        fillPdf();
    })
    async function getToolTips(){
        AsyncData.Tooltips = await fetch("./tooltips.json").then(response => {
            if(!response.ok) return null
            return response.json()
        });
        addTooltipListeners(defenseElements[0].parentElement,templates, "Fortitude", AsyncData.Tooltips["Fortitude"])
        addTooltipListeners(defenseElements[1].parentElement,templates, "Reflex", AsyncData.Tooltips["Reflex"])
        addTooltipListeners(defenseElements[2].parentElement,templates, "Will", AsyncData.Tooltips["Will"])
    }
    getToolTips();
})