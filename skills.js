import { CLASSES, STATS, Character } from "./definitions.js";
import { Generate } from "./utils.js";

export let Skills = []

export class Skill{
    classList;
    static #SkillsTagged = 0;
    static #pointsEl;
    static SpeciesBonus = 0;
    static ClassBonus = 0;
    static Tags = 0;

    static #computePoints(){
        return Math.max(this.Tags + this.SpeciesBonus + this.ClassBonus, 1) - this.#SkillsTagged
    }

    static CheckSkills(){
        return this.#computePoints() == 0;
    }

    static Initialize(_pointsEl){
        this.Tags = Character.Stats[STATS.INTELLIGENCE].Modifier();
        this.#pointsEl = _pointsEl;
    }
    static Update(){
        this.ClassBonus = Character.Class.SkillPointsBonus;
        this.SpeciesBonus = Character.Species.SkillPointsBonus;
        this.Tags = Character.Stats[STATS.INTELLIGENCE].Modifier();
        this.#pointsEl.textContent = this.#computePoints();
    }
    Update(){
        const cont = this.value_element.parentElement.parentElement;
        if(!this.#isValidSkill(Character.Class.classId, Character.Feats.getFeats())){
            if(!Character.Feats.getFeats().some(v => v.featId == Generate.SkillTrainingId(this.skillId))){
                cont.classList.add("not-active")
                this.untagSkill();
            }
        }
        else
            cont.classList.remove("not-active")
        this.value_element.textContent = this.computeSkill()
    }

    constructor(_skill, classMap, ability, value_element, feats=[], tagged=false){
        this.skillId = _skill;
        this.tagged = tagged;
        this.ability = ability;
        this.classList = classMap[_skill];
        this.featList = feats
        this.value_element = value_element;
        this.skillFocus = false;
    }

    #isValidSkill(_class, _feats){
        return this.classList.includes(_class) ||
            _feats.some(v => this.featList.includes(v.featId));
    }

    untagSkill(){
        if(this.tagged){
            this.tagged = false;
            Skill.#SkillsTagged -= 1;
        }
        if(this.skillFocus){
            this.unApplySkillFeat(Generate.SkillFocusId(this.skillId));
        }
    }
    applySkillFeat(featId){
        const feats = Character.Feats.getFeats()
        const ind = feats.findIndex(x => x.featId == featId) ;
        if(ind >= 0)
            feats[ind].apply();
    }
    unApplySkillFeat(featId){
        const feats = Character.Feats.getFeats()
        const ind = feats.findIndex(x => x.featId == featId) ;
        if(ind >= 0)
            feats[ind].unApply();
    }
    
    #tagSkill(){
        if (!this.#isValidSkill(Character.Class.classId, Character.Feats.getFeats()))
            return false;
        if (!this.tagged && (Skill.#computePoints() > 0)){
            this.tagged = true;
            Skill.#SkillsTagged += 1;
            this.applySkillFeat(Generate.SkillFocusId(this.skillId))
            return true;
        } else if (this.tagged){
            if(Character.Feats.getFeats().some(x => x.featId.includes(Generate.SkillTrainingId(this.skillId))))
                return;
            this.untagSkill();
            return true
        }
        return false;
    }

    computeSkill(){
        let value = 0;
        if(this.tagged)
            value += 5;
        if(this.skillFocus)
            value += 5
        value += Character.Stats[this.ability].Modifier();
        return value;
    }

    SetupEventListener(input_element){
        input_element.addEventListener('change', (e) => {
            e.preventDefault()
            const el = e.target
            this.#tagSkill()
            input_element.checked = this.tagged;
            this.Update();
            Skill.Update();
        })
    }
}