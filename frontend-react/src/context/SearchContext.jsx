import { createContext, useContext, useEffect, useState } from "react";

const SearchContext = createContext();

export function SearchProvider({ children }) {

    const [selectedPathway, setSelectedPathway] = useState(null);
    const [selectedTrack, setSelectedTrack] = useState(null);
    const [selectedCombination, setSelectedCombination] = useState(null);

    const [favorites, setFavorites] = useState([]);
    const [selectedSchools, setSelectedSchools] = useState([]);
    const [compareSchools, setCompareSchools] = useState([]);

    const [schools, setSchools] = useState([]);

    const [schoolName, setSchoolName] = useState("");

    const [filters, setFilters] = useState({
        county: "",
        gender: "",
        cluster: "",
        accommodation: "",
        institutionType: "",
        sub_county: ""
    });

    const [loaded, setLoaded] = useState(false);


    // =========================
    // LOAD SAVED DATA
    // =========================

    useEffect(() => {

        const savedSearch =
            localStorage.getItem("searchState");

        if (savedSearch) {

            const data = JSON.parse(savedSearch);

            setSelectedPathway(
                data.selectedPathway || null
            );

            setSelectedTrack(
                data.selectedTrack || null
            );

            setSelectedCombination(
                data.selectedCombination || null
            );

            setSchoolName(
                data.schoolName || ""
            );

            setFilters(
                data.filters || {
                    county: "",
                    gender: "",
                    cluster: "",
                    accommodation: "",
                    institutionType: "",
                    sub_county: ""
                }
            );
        }


        const savedFavorites =
            localStorage.getItem("favorites");

        if (savedFavorites) {

            setFavorites(
                JSON.parse(savedFavorites)
            );
        }


        const savedSelectedSchools =
            localStorage.getItem("selectedSchools");

        if (savedSelectedSchools) {

            setSelectedSchools(
                JSON.parse(savedSelectedSchools)
            );
        }


        setLoaded(true);

    }, []);


    // =========================
    // SAVE SEARCH
    // =========================

    useEffect(() => {

        if (!loaded) return;

        localStorage.setItem(
            "searchState",
            JSON.stringify({
                selectedPathway,
                selectedTrack,
                selectedCombination,
                schoolName,
                filters
            })
        );

    }, [
        selectedPathway,
        selectedTrack,
        selectedCombination,
        schoolName,
        filters,
        loaded
    ]);


    // =========================
    // SAVE FAVORITES
    // =========================

    useEffect(() => {

        if (!loaded) return;

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

    }, [favorites, loaded]);


    // =========================
    // SAVE SELECTED SCHOOLS
    // =========================

    useEffect(() => {

        if (!loaded) return;

        localStorage.setItem(
            "selectedSchools",
            JSON.stringify(selectedSchools)
        );

    }, [selectedSchools, loaded]);


    // =========================
    // ADD SCHOOL TO MY 8
    // =========================

    function addSelectedSchool(school) {

        if (selectedSchools.length >= 8) {
            return false;
        }

        const alreadySelected =
            selectedSchools.some(
                s => s.id === school.id
            );

        if (alreadySelected) {
            return false;
        }

        setSelectedSchools([
            ...selectedSchools,
            school
        ]);

        return true;
    }


    // =========================
    // REMOVE SCHOOL FROM MY 8
    // =========================

    function removeSelectedSchool(schoolId) {

        setSelectedSchools(
            selectedSchools.filter(
                school => school.id !== schoolId
            )
        );
    }


    // =========================
    // CHECK IF SCHOOL IS SELECTED
    // =========================

    function isSchoolSelected(schoolId) {

        return selectedSchools.some(
            school => school.id === schoolId
        );
    }


    return (

        <SearchContext.Provider

            value={{

                // Search
                selectedPathway,
                setSelectedPathway,

                selectedTrack,
                setSelectedTrack,

                selectedCombination,
                setSelectedCombination,

                schoolName,
                setSchoolName,

                filters,
                setFilters,

                // Schools
                schools,
                setSchools,

                // Favorites
                favorites,
                setFavorites,

                // Compare
                compareSchools,
                setCompareSchools,

                // My 8 Schools
                selectedSchools,
                setSelectedSchools,
                addSelectedSchool,
                removeSelectedSchool,
                isSchoolSelected,

                // Loading
                loaded

            }}

        >

            {children}

        </SearchContext.Provider>

    );

}


export function useSearch() {

    return useContext(SearchContext);

}