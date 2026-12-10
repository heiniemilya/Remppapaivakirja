import axios from 'axios'
const palvelin = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// Hae kaikki rempat
export const getRempat = async () => {
    try {
        const response = await axios.get(`${palvelin}/rempat/all`)
        return (response)
    } catch (error) {
        return ({ 
            status: error.response?.status || 500, 
            message: 'Haku ei onnistunut: ' + error.message
        })
    }
}

// Hae remppa id:n perusteella
export const getRemppaById = async (id) => {
    try {
        const response = await axios.get(`${palvelin}/rempat/one/${id}`)
        return (response)
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: 'Remontin haku epäonnistui: ' + error.message
        }
    }
}

// Lisää remppa
export const addRemppa = async (remppaData) => {
    try {
        const response = await axios.post(`${palvelin}/rempat/add`, remppaData)
        return (response)
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: 'Lisäys epäonnistui: ' + error.message
        }
    }
}

// Muokkaa remppaa
export const editRemppa = async (remppaData) => {
    try {
        const response = await axios.post(`${palvelin}/rempat/edit`, remppaData)
        return (response)
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: 'Muokkaus epäonnistui: ' + error.message
        }
    }
}

// Poista remppa id:n perusteella
export const deleteRemppa = async (id) => {
    try {
        const response = await axios.delete(`${palvelin}/rempat/delete/${id}`)
        return (response)
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: 'Poisto epäonnistui: ' + error.message
        }
    }
}