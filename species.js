import { SPECIES, Character } from './definitions.js'
import { Skill } from './skills.js';

const speciesSelector = document.querySelector("#species")

export class Species{
    static #SpeciesData = {};
    static SpeciesInfo
    static WorkingList
    static async initialize(){
        this.#SpeciesData = await fetch("./species.json")
            .then(response => {
                if(!response.ok) 
                    return null;
                return response.json();
            });
        if(this.#SpeciesData == null)
            alert("No species data was found.")
        else
            Character.Species = new Species("None");
        this.SpeciesInfo = await fetch("./species_desc.json")
            .then(response => {
                if(!response.ok) 
                    return null;
                return response.json();
            });
        if(this.SpeciesInfo == null)
            alert("No species information was found.")
        SPECIES.forEach(species =>{
            if(!this.CheckIfSpeciesValid(species)){
                speciesSelector.querySelector(`option[value="${species}"]`).remove();
            }
        });
        this.WorkingList = [...speciesSelector.querySelectorAll("option")].map(option => (option.value))
        console.log(this.#SpeciesData);
    }
    constructor(speciesId){
        this.speciesId = speciesId;
        this.size = Species.#SpeciesData[speciesId]?.Size ?? "Medium";
        this.speed = Species.#SpeciesData[speciesId]?.Speed ?? 6;
        this.languages = Species.#SpeciesData[speciesId]?.Languages ?? "Basic";
        this.hpBonus = Species.#SpeciesData[speciesId]?.HpBonus ?? 0;
        this.fpBonus = Species.#SpeciesData[speciesId]?.FpBonus ?? 0;
        this.fortBonus = Species.#SpeciesData[speciesId]?.DefenseBonuses?.fort ?? 0;
        this.willBonus = Species.#SpeciesData[speciesId]?.DefenseBonuses?.will ?? 0;
        this.refBonus = Species.#SpeciesData[speciesId]?.DefenseBonuses?.ref ?? 0;
        this.feats = Species.#SpeciesData[speciesId]?.Feats ?? [];
        this.FeatPointsBonus = Species.#SpeciesData[speciesId]?.BonusFeats ?? 0;
        this.SkillPointsBonus = Species.#SpeciesData[speciesId]?.BonusSkills ?? 0;
        this.StatsBonus = Species.#SpeciesData[speciesId]?.StatModifiers ?? {};

        Character.Class.SpeciesFortBonus = this.fortBonus;
        Character.Class.SpeciesWillBonus = this.willBonus;
        Character.Class.SpeciesRefBonus = this.refBonus;
        Skill.SpeciesBonus = this.SkillPointsBonus;
        for(const k in Character.Stats){
            if(this.StatsBonus[k] != undefined)
                Character.Stats[k].speciesBonus = this.StatsBonus[k];
            else
                Character.Stats[k].speciesBonus = 0;
        }
        Character.Feats.SpeciesFeats = this.feats;
    }
    static CheckIfSpeciesValid(speciesId){
        return this.#SpeciesData[speciesId] != undefined
    }
}