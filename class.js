import { CLASSES, STATS, FEATS, Character } from './definitions.js'

export class Class{
    static ClassData
    static #defense_elements;
    static #hp_element
    static initialize(hpEl, defense_elements){
        this.#defense_elements = defense_elements;
        this.#hp_element = hpEl;
        this.#initialize();
    }
    static async #initialize(){
        this.ClassData = await fetch("./classes.json")
            .then(response => {
                if(!response.ok) 
                    return null;
                return response.json();
            });
        if(this.ClassData == null)
            alert("No class data was found.")
    }
    static UpdateDefenses(){
        this.#hp_element.textContent = Character.Class.hitpoints();
        this.#defense_elements[0].textContent = Character.Class.fortitude();
        this.#defense_elements[1].textContent = Character.Class.reflex();
        this.#defense_elements[2].textContent = Character.Class.will();
    }
    static getHitDie(classId){
        switch(classId){
            case CLASSES.JEDI: return "d10";
            case CLASSES.SCOUT: return "d8";
            case CLASSES.SCOUNDREL: return "d6";
            case CLASSES.NOBLE: return "d6";
            case CLASSES.SOLDIER: return "d10";
        }
    }

    static getHpBonus(classId){
        switch(classId){
            case CLASSES.JEDI:return 30;
            case CLASSES.SCOUT:return 24;
            case CLASSES.SCOUNDREL:return 18;
            case CLASSES.NOBLE:return 18;
            case CLASSES.SOLDIER:return 30;
        }
    }

    static getFpBonus(classId){
        switch(classId){
            case CLASSES.JEDI:return 5;
            case CLASSES.SCOUT:return 5;
            case CLASSES.SCOUNDREL:return 5;
            case CLASSES.NOBLE:return 5;
            case CLASSES.SOLDIER:return 5;
        }
    }

    static getBAB(classId){
        switch(classId){
            case CLASSES.JEDI:return 1;
            case CLASSES.SCOUT:return 0;
            case CLASSES.SCOUNDREL:return 0;
            case CLASSES.NOBLE:return 0;
            case CLASSES.SOLDIER:return 1;
        }
    }

    static getCredits(classId){
        switch(classId){
            case CLASSES.JEDI:return "3d4 x 100";
            case CLASSES.SCOUT:return "3d4 x 250";
            case CLASSES.SCOUNDREL:return "3d4 x 250";
            case CLASSES.NOBLE:return "3d4 x 400";
            case CLASSES.SOLDIER:return "3d4 x 250";
        }
    }

    static getStartingFeats(classId){
        switch(classId){
            case CLASSES.JEDI:return [FEATS.FORCE_SENSITIVITY, FEATS.WEAPON_LIGHTSABER, FEATS.WEAPON_SIMPLE]
            case CLASSES.SCOUT:return [FEATS.SHAKE_IT_OFF, FEATS.WEAPON_PISTOLS, FEATS.WEAPON_RIFLES, FEATS.WEAPON_SIMPLE]
            case CLASSES.SCOUNDREL:return [FEATS.POINT_BLANK_SHOT,FEATS.WEAPON_PISTOLS,FEATS.WEAPON_SIMPLE]
            case CLASSES.NOBLE:return [FEATS.LINGUIST,FEATS.WEAPON_PISTOLS,FEATS.WEAPON_SIMPLE];
            case CLASSES.SOLDIER:return [ FEATS.ARMOR_LIGHT, FEATS.ARMOR_MEDIUM, FEATS.WEAPON_PISTOLS, FEATS.WEAPON_RIFLES, FEATS.WEAPON_SIMPLE];
            default: return [];
        }
    }
    static getSkillBonus(classId){
        switch(classId){
            case CLASSES.JEDI:return 2;
            case CLASSES.NOBLE:return 6;
            case CLASSES.SCOUNDREL:return 4;
            case CLASSES.SCOUT:return 5;
            case CLASSES.SOLDIER:return 3;
            default:return 0;
        }
    }
    static getFortBonus(_classId){
        switch(_classId){
            case CLASSES.JEDI: return 1;
            case CLASSES.SCOUT: return 1;
            case CLASSES.SOLDIER: return 2;
            default: return 0;
        }
    }
    static getRefBonus(_classId){
        switch(_classId){
            case CLASSES.JEDI: return 1;
            case CLASSES.NOBLE: return 1;
            case CLASSES.SCOUNDREL: return 2;
            case CLASSES.SCOUT: return 2;
            case CLASSES.SOLDIER: return 1;
            default: return 0;
        }
    }
    static getWillBonus(_classId){
        switch(_classId){
            case CLASSES.JEDI: return 1;
            case CLASSES.NOBLE: return 2;
            case CLASSES.SCOUNDREL: return 1;
            default: return 0;
        }
    }

    constructor(_classId){
        this.classId = _classId;
        this.basicAttackBonus = Class.getBAB(_classId);
        this.hitDie = Class.getHitDie(_classId);
        this.hpBonus = Class.getHpBonus(_classId);
        this.fpBonus = Class.getFpBonus(_classId);
        this.featFpBonus = 0;
        this.featHpBonus = 0;
        this.startingFeats = Class.getStartingFeats(_classId);
        this.credits = Class.getCredits(_classId);
        this.SkillPointsBonus = Class.getSkillBonus(_classId);
        this.ClassFortBonus = Class.getFortBonus(_classId);
        this.ClassWillBonus = Class.getWillBonus(_classId);
        this.ClassRefBonus = Class.getRefBonus(_classId);
        this.FeatFortBonus = 0;
        this.FeatWillBonus = 0;
        this.FeatRefBonus = 0;
        this.SpeciesFortBonus = Character.Species.forBonus ?? 0;
        this.SpeciesWillBonus = Character.Species.willBonus ?? 0;
        this.SpeciesRefBonus = Character.Species.refBonus ?? 0;
        this.DamageThresholdBonus = 0;
        Character.Feats.ClassFeats = this.startingFeats;
    }
    
    DamageThreshold()
    {
        return this.fortitude() + this.DamageThresholdBonus;
    }

    hitpoints(){
        return this.hpBonus + + this.featHpBonus + Character.Stats[STATS.CONSTITUTION].Modifier();
    }
    forcepoints(){
        return this.fpBonus + this.featFpBonus;
    }

    fortitude(){
        return this.ClassFortBonus + this.FeatFortBonus + this.SpeciesFortBonus + 11 + Character.Stats[STATS.CONSTITUTION].Modifier();
    }
    reflex(){
        let sizeBonus = 0;
        switch(Character.Species.size){
            case "Small": sizeBonus = 1; break;
            case "Large": sizeBonus = -1; break;
        }
        return this.ClassRefBonus + this.FeatRefBonus + this.SpeciesRefBonus + 10 + Character.Stats[STATS.DEXTERITY].Modifier() + sizeBonus;
    }
    will(){
        return this.ClassWillBonus + this.FeatWillBonus + this.SpeciesWillBonus + 11 + Character.Stats[STATS.WISDOM].Modifier();
    }
}