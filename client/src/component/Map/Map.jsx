import MapImg from "../../assets/Map.png"
import PublicNav from "../PublicNav/PublicNav"
import './Map.css'
export default function Map() {
    document.title="Project sites"
    return (
        <>
            <PublicNav />
            <div className="map_main">
                <img src={MapImg} alt="Map of India showing the project sites: Ludhiana, Vidisha, Vadodara, Puri and Puducherry" />
            </div>
        </>
    )
}
