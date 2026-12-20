import { FEATS, Character } from "./definitions.js";
import { Skill } from "./skills.js";
import { Enum } from "./utils.js"

const FEAT_TYPES = new Enum({
    DESCRIPTION: "DESCRIPTION",
    TRAINED:"TRAINED",
})

const REQUIREMENTS = new Enum({
    SKILL:"SKILL",
    STAT:"STAT",
    TRAINED:"TRAINED",
})

class FeatRequirement{

    verifyRequirement(){
        switch(this.type){
            case REQUIREMENTS.SKILL:
                Character.Skills[this.key] >= this.value;
        }
            
    }

    constructor(type, key, value){
        this.type = type;
        this.key = key;
        this.value = value;
    }
}

export class FeatManager{
    static FeatEl
    static FeatPoints
    static FeatsAdded;

    static initialize(_el){
        this.FeatEl = _el;
    }

    Update(){
        console.log(this.classFeats)
        for(let x of this.classFeats){if(x != undefined) x.apply();}
        for(let x of this.speciesFeats){x?.apply();}
        for(let x of this.otherFeats){x?.apply();}
        FeatManager.FeatEl.textContent = this.getFeatsString()
    }

    constructor(){
        this.classFeats = [];
        this.speciesFeats = [];
        this.otherFeats = [];  
    }
    #setFeatsAtr(value){
        let feats = []
        for(const x of value){
            feats.push(new Feat(x))
        }
        return feats;
    }
    set ClassFeats(value){this.classFeats = this.#setFeatsAtr(value);}
    set SpeciesFeats(value){this.speciesFeats = this.#setFeatsAtr(value);}
    set OtherFeats(value){this.otherFeats = this.#setFeatsAtr(value);}
    get ClassFeats(){return this.classFeats;};
    get SpeciesFeats(){return this.speciesFeats;};
    get OtherFeats(){return this.otherFeats;};
    
    #primitiveFilter(arr){
        return arr.filter(x => 
            ![FEATS.WEAPON_HEAVY, FEATS.WEAPON_PISTOLS, FEATS.WEAPON_RIFLES].includes(x)
        )
    }

    getFeats(){
        let feats;
        if(this.speciesFeats.includes(FEATS.PRIMITIVE)){
            feats = [
                ...this.#primitiveFilter(this.classFeats), 
                ...this.#primitiveFilter(this.speciesFeats),
                ...this.#primitiveFilter(this.otherFeats)
            ]
        } else {
            feats = [...this.classFeats, ...this.speciesFeats, ...this.otherFeats]
        }
        return feats;
    }
    getFeatsString(){
        const feats = this.getFeats();
        let hasArmor = false;
        let hasWeapon = false;
        let hasFocus = false;
        let hasTraining = false;
        let armor = "Armor Proficiency (";
        let weapon = "Weapon Proficiency (";
        let focus = "Skill Focus (";
        let training = "Skill Training (";
        let string = "";
        for(const f of feats){
            console.log(f)
            if(f.featId.includes("Skill Training")){
                training += `${f.featId.replace("Skill Training [", "").replace("]", "")}, `
                hasTraining = true;
                continue;
            }
            if(f.featId.includes("Skill Focus")){
                focus += `${f.featId.replace("Skill Focus [", "").replace("]", "")}, `
                hasFocus = true;
                continue;
            }
            if(f.featId.includes("Weapon Proficiency")){
                weapon += `${f.featId.replace("Weapon Proficiency (", "").replace(")", "")}, `
                hasWeapon = true;
                continue;
            }
            if(f.featId.includes("Armor Proficiency")){
                armor += `${f.featId.replace("Armor Proficiency (", "").replace(")", "")}, `
                hasArmor = true;
                continue;
            }
            string += `${f.featId}; `
        }
        if(hasTraining) string += `${training}); `.replace(", )", ")")
        if(hasFocus) string += `${focus}); `.replace(", )", ")")
        if(hasWeapon) string += `${weapon}); `.replace(", )", ")")
        if(hasArmor) string += `${armor}); `.replace(", )", ")")
        return string.trim();
    }
}



export class Feat{
    constructor(featId){
        this.applied = false;
        if(featId.includes("Skill Focus"))
            return new FocusFeat(featId);
        if(featId.includes("Skill Training"))
            return new TrainingFeat(featId);
        else
            return new DescFeat(featId);
    }
    checkToApply(){
        if(!this.applied)
            this.apply();
    }
    apply(){}
    unApply(){}
}

class FeatAbstract{
    constructor(featId){
        this.featId = featId;
        this.applied = false;
    }
    checkToApply(){
        if(!this.applied)
            this.apply();
    }
    apply(){}
    unApply(){}
    [Symbol.toPrimitive](hint){
        return this.featId;
    }
}
class DescFeat extends FeatAbstract{
    constructor(featId){
        super(featId);
    }
}

class SkillFeat extends FeatAbstract{
    constructor(featId){
        super(featId)
        this.skillId = featId
            .replace("Skill Training [", "")
            .replace("Skill Focus [","")
            .replace("]","").trim()
    }
    apply(){
        Character.Skills[this.skillId].Update();
        Skill.Update();
    }
    unApply(){
        Character.Skills[this.skillId].Update();
        Skill.Update();
        this.applied = false;
    }
}

export class TrainingFeat extends SkillFeat{
    constructor(featId){
        super(featId)
    }
    apply(){
        if(!this.applied){
            const skill = Character.Skills[this.skillId]
            if(skill.tagged)
                skill.untagSkill();
            skill.tagged = true;
            this.applied = true;
        }
        super.apply();
    }
    unApply(){
        if(!this.applied)
            return;
        Character.Skills[this.skillId].tagged = false;
        super.unApply();
    }
}

export class FocusFeat extends SkillFeat{
    constructor(featId){
        super(featId)
    }
    apply(){
        if(!this.applied){
            const skill = Character.Skills[this.skillId]
            if(skill.tagged){
                console.log("focus it")
                skill.skillFocus = true;
                this.applied = true;
            }
        }
        super.apply();
    }
    unApply(){
        if(!this.applied)
            return;
        Character.Skills[this.skillId].skillFocus = false;
        super.unApply();
    }
}