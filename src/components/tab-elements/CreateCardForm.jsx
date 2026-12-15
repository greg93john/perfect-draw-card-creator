import { useRef, useState } from "react"

function CreateCardForm(props) {
    const [prevStrength, setPrevStrength] = useState(props.createCard.strength);
    const customImgFileRef = useRef(null);
    const customBackgroundImgFileRef = useRef(null);

    function CheckIfSubmitable() {
        return (props.createCard.name === "");
    }

    function CheckIfHasImage(val) {
        let _temp = props.createCard;
        return(_temp[val] === null ? false : true);
    }

    function dataURItoBlob(dataURI) {
        // convert base64/URLEncoded data component to raw binary data held in a string
        let byteString;
        if (dataURI.split(',')[0].indexOf('base64') >= 0)
            byteString = atob(dataURI.split(',')[1]);
        else
            byteString = unescape(dataURI.split(',')[1]);

        // separate out the mime component
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

        // write the bytes of the string to a typed array
        const ia = new Uint8Array(byteString.length);

        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }

        return new Blob([ia], { type: mimeString });
    }

    function UpdateCreateCardValue(attribute, val) {
        if (attribute === "customImg" || attribute === "customBackgroundImg") {
            if(val === null) {
                let _temp = props.createCard;
                _temp[attribute] = val;
                _temp[attribute+"URL"] = val;
                props.setCreateCard(
                    {..._temp}
                );
                if (attribute == "customImg") {
                    customImgFileRef.current.value = ""; 
                } else {
                    customBackgroundImgFileRef.current.value = "";
                }
            } else {
                const reader = new FileReader();
                reader.addEventListener('load', () => {
                    let _temp = props.createCard;
                    _temp[attribute] = reader.result;

                    _temp[attribute+"Blob"] = dataURItoBlob(_temp[attribute]);
                    _temp[attribute+"URL"] = URL.createObjectURL(_temp[attribute+"Blob"]);

                    props.setCreateCard(
                        { ..._temp }
                    );
                });
                reader.readAsDataURL(val);
            }
        }

        else {
            let _temp = props.createCard;
            if (attribute === "type" && val === "invocation") {
                setPrevStrength(_temp.strength);
                _temp.strength = "";
            } else if (attribute === "type" && val !== "invocation" && _temp.strength === "") {
                _temp.strength = prevStrength;
            }
            _temp[attribute] = val;

            props.setCreateCard(
                { ..._temp }
            );
        }

    }

    const handelSubmit = (e) => { e.preventDefault(); props.submitCreatedCard(); };

    return (
        <form id="create-card-form" className="text-start" onSubmit={handelSubmit}>
            Name:
            <input className="border-0 border-bottom border-dark w-100" id="name" type="text" maxLength={200} value={props.createCard.name} onChange={(e) => { UpdateCreateCardValue("name", e.target.value) }} />

            <br />
            <br />

            Type:
            <select className="w-100" name="type-field" id="type" value={props.createCard.type} onChange={e => UpdateCreateCardValue("type", e.target.value)}>
                <option value="warrior">Warrior</option>
                <option value="item">Item</option>
                <option value="invocation">Invocation</option>
            </select>

            <br />

            {
                props.createCard.strength !== "" ?
                    <div className="">
                        Strength :
                        <select className="w-100" name="strength-field" id="strength" value={props.createCard.strength} onChange={e => UpdateCreateCardValue("strength", e.target.value)}>
                            <option value="Weak">Weak</option>
                            <option value="Normal">Normal</option>
                            <option value="Strong">Strong</option>
                        </select>
                    </div>
                    :
                    <div>
                        <br />
                        <br />
                    </div>
            }

            <br />

            Ace: <input id="ace" type="checkbox" value={props.createCard.isAce} onChange={e => UpdateCreateCardValue("isAce", e.target.checked)} />

            <br />
            <br />

            Upload Artwork Image (16:9 aspect ratio)
            <br />
            <input ref={customImgFileRef} id="upload-image-input" type="file" onChange={(e) => { if (e.target.files[0]) { UpdateCreateCardValue("customImg", e.target.files[0]) } }} />
            <br />
            <button disabled={!CheckIfHasImage("customImg")} id="delete-image-input" type="button" className="btn btn-secondary my-3" onClick={()=>{UpdateCreateCardValue("customImg", null)}}>
                Remove
            </button>
            <br />
            <br />

            Upload Card Background Image (5:7 aspect ratio)
            <br />
            <input ref={customBackgroundImgFileRef} id="upload-image-input" type="file" onChange={(e) => { if (e.target.files[0]) { UpdateCreateCardValue("customBackgroundImg", e.target.files[0]) } }} />
            <br />
            <button disabled={!CheckIfHasImage("customBackgroundImg")} id="delete-image-input" type="button" className="btn btn-secondary my-3" onClick={()=>{UpdateCreateCardValue("customBackgroundImg", null)}}>
                Remove
            </button>
            <br />
            <br />

            Effect:

            <br />

            <textarea className="w-100" id="effect-input" rows="5" maxLength={2000} value={props.createCard.effect} onChange={(e) => { UpdateCreateCardValue("effect", e.target.value) }}></textarea>

            <br />

            <button disabled={CheckIfSubmitable()} type="submit" className="btn btn-primary my-3">Create</button>
        </form>
    )
}

export default CreateCardForm