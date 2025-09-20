// Configuración de la API
const API_BASE_URL = 'http://54.144.123.131:8080/api/properties';

// Variables globales
let currentPage = 0;
let totalPages = 0;
let currentProperties = [];
let editingPropertyId = null;

// Elementos DOM
const elements = {
    // Botones principales
    addPropertyBtn: document.getElementById('add-property-btn'),
    refreshBtn: document.getElementById('refresh-btn'),
    
    // Modal
    propertyModal: document.getElementById('property-modal'),
    modalTitle: document.getElementById('modal-title'),
    closeModal: document.querySelector('.close'),
    cancelBtn: document.getElementById('cancel-btn'),
    
    // Formulario
    propertyForm: document.getElementById('property-form'),
    propertyId: document.getElementById('property-id'),
    propertyAddress: document.getElementById('property-address'),
    propertyPrice: document.getElementById('property-price'),
    propertySize: document.getElementById('property-size'),
    propertyDescription: document.getElementById('property-description'),
    
    // Errores del formulario
    addressError: document.getElementById('address-error'),
    priceError: document.getElementById('price-error'),
    sizeError: document.getElementById('size-error'),
    descriptionError: document.getElementById('description-error'),
    
    // Filtros
    searchAddress: document.getElementById('search-address'),
    minPrice: document.getElementById('min-price'),
    maxPrice: document.getElementById('max-price'),
    minSize: document.getElementById('min-size'),
    searchBtn: document.getElementById('search-btn'),
    clearFiltersBtn: document.getElementById('clear-filters-btn'),
    
    // Lista de propiedades
    propertiesList: document.getElementById('properties-list'),
    emptyState: document.getElementById('empty-state'),
    addFirstProperty: document.getElementById('add-first-property'),
    loading: document.getElementById('loading'),
    
    // Paginación
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    pageInfo: document.getElementById('page-info'),
    
    // Notificaciones
    notification: document.getElementById('notification'),
    
    // Modal de confirmación
    confirmModal: document.getElementById('confirm-modal'),
    confirmDelete: document.getElementById('confirm-delete'),
    cancelDelete: document.getElementById('cancel-delete'),
    propertyToDelete: document.getElementById('property-to-delete')
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadProperties();
});

// Event Listeners
function initializeEventListeners() {
    // Botones principales
    elements.addPropertyBtn.addEventListener('click', openCreateModal);
    elements.refreshBtn.addEventListener('click', loadProperties);
    elements.addFirstProperty.addEventListener('click', openCreateModal);
    
    // Modal
    elements.closeModal.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.propertyModal.addEventListener('click', (e) => {
        if (e.target === elements.propertyModal) closeModal();
    });
    
    // Formulario
    elements.propertyForm.addEventListener('submit', handleFormSubmit);
    
    // Validación en tiempo real
    elements.propertyAddress.addEventListener('input', validateAddress);
    elements.propertyPrice.addEventListener('input', validatePrice);
    elements.propertySize.addEventListener('input', validateSize);
    elements.propertyDescription.addEventListener('input', validateDescription);
    
    // Filtros
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.clearFiltersBtn.addEventListener('click', clearFilters);
    
    // Búsqueda en tiempo real
    elements.searchAddress.addEventListener('input', debounce(handleSearch, 500));
    elements.minPrice.addEventListener('input', debounce(handleSearch, 500));
    elements.maxPrice.addEventListener('input', debounce(handleSearch, 500));
    elements.minSize.addEventListener('input', debounce(handleSearch, 500));
    
    // Paginación
    elements.prevPage.addEventListener('click', () => changePage(currentPage - 1));
    elements.nextPage.addEventListener('click', () => changePage(currentPage + 1));
    
    // Modal de confirmación
    elements.cancelDelete.addEventListener('click', closeConfirmModal);
    elements.confirmModal.addEventListener('click', (e) => {
        if (e.target === elements.confirmModal) closeConfirmModal();
    });
}

// Funciones de validación
function validateAddress() {
    const address = elements.propertyAddress.value.trim();
    if (!address) {
        showFieldError('address', 'La dirección es obligatoria');
        return false;
    }
    if (address.length > 100) {
        showFieldError('address', 'La dirección no puede exceder 100 caracteres');
        return false;
    }
    clearFieldError('address');
    return true;
}

function validatePrice() {
    const price = parseFloat(elements.propertyPrice.value);
    if (!price || price <= 0) {
        showFieldError('price', 'El precio debe ser mayor a 0');
        return false;
    }
    if (price > 99999999.99) {
        showFieldError('price', 'El precio no puede exceder 99,999,999.99');
        return false;
    }
    clearFieldError('price');
    return true;
}

function validateSize() {
    const size = parseFloat(elements.propertySize.value);
    if (!size || size <= 0) {
        showFieldError('size', 'El tamaño debe ser mayor a 0');
        return false;
    }
    if (size > 99999999.99) {
        showFieldError('size', 'El tamaño no puede exceder 99,999,999.99');
        return false;
    }
    clearFieldError('size');
    return true;
}

function validateDescription() {
    const description = elements.propertyDescription.value.trim();
    if (description.length > 500) {
        showFieldError('description', 'La descripción no puede exceder 500 caracteres');
        return false;
    }
    clearFieldError('description');
    return true;
}

function validateForm() {
    const isAddressValid = validateAddress();
    const isPriceValid = validatePrice();
    const isSizeValid = validateSize();
    const isDescriptionValid = validateDescription();
    
    return isAddressValid && isPriceValid && isSizeValid && isDescriptionValid;
}

function showFieldError(field, message) {
    const errorElement = elements[field + 'Error'];
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearFieldError(field) {
    const errorElement = elements[field + 'Error'];
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

function clearAllErrors() {
    ['address', 'price', 'size', 'description'].forEach(clearFieldError);
}

// Funciones de notificación
function showNotification(message, type = 'success') {
    elements.notification.textContent = message;
    elements.notification.className = `notification ${type}`;
    elements.notification.classList.remove('hidden');
    
    setTimeout(() => {
        elements.notification.classList.add('hidden');
    }, 5000);
}

// Funciones de modal
function openCreateModal() {
    editingPropertyId = null;
    elements.modalTitle.textContent = 'Agregar Nueva Propiedad';
    elements.propertyForm.reset();
    clearAllErrors();
    elements.propertyModal.classList.remove('hidden');
    elements.propertyAddress.focus();
}

function openEditModal(property) {
    editingPropertyId = property.id;
    elements.modalTitle.textContent = 'Editar Propiedad';
    
    elements.propertyId.value = property.id;
    elements.propertyAddress.value = property.address;
    elements.propertyPrice.value = property.price;
    elements.propertySize.value = property.size;
    elements.propertyDescription.value = property.description || '';
    
    clearAllErrors();
    elements.propertyModal.classList.remove('hidden');
    elements.propertyAddress.focus();
}

function closeModal() {
    elements.propertyModal.classList.add('hidden');
    elements.propertyForm.reset();
    clearAllErrors();
    editingPropertyId = null;
}

function closeConfirmModal() {
    elements.confirmModal.classList.add('hidden');
}

// Funciones de API
async function apiCall(url, options = {}) {
    try {
        showLoading(true);
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            let errorMessage = 'Error en la operación';
            
            if (response.status === 404) {
                errorMessage = 'Propiedad no encontrada';
            } else if (response.status === 400) {
                errorMessage = 'Datos inválidos';
            } else if (response.status >= 500) {
                errorMessage = 'Error del servidor';
            }
            
            throw new Error(errorMessage);
        }
        
        if (response.status === 204) {
            return null; // No content
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    } finally {
        showLoading(false);
    }
}

// CRUD Operations
async function loadProperties() {
    try {
        const properties = await apiCall(API_BASE_URL);
        currentProperties = properties || [];
        displayProperties(currentProperties);
    } catch (error) {
        showNotification('Error al cargar las propiedades: ' + error.message, 'error');
        displayProperties([]);
    }
}

async function createProperty(propertyData) {
    try {
        const newProperty = await apiCall(API_BASE_URL, {
            method: 'POST',
            body: JSON.stringify(propertyData)
        });
        
        showNotification('Propiedad creada exitosamente', 'success');
        closeModal();
        loadProperties();
    } catch (error) {
        showNotification('Error al crear la propiedad: ' + error.message, 'error');
    }
}

async function updateProperty(id, propertyData) {
    try {
        const updatedProperty = await apiCall(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(propertyData)
        });
        
        showNotification('Propiedad actualizada exitosamente', 'success');
        closeModal();
        loadProperties();
    } catch (error) {
        showNotification('Error al actualizar la propiedad: ' + error.message, 'error');
    }
}

async function deleteProperty(id) {
    try {
        await apiCall(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        showNotification('Propiedad eliminada exitosamente', 'success');
        closeConfirmModal();
        loadProperties();
    } catch (error) {
        showNotification('Error al eliminar la propiedad: ' + error.message, 'error');
        closeConfirmModal();
    }
}

// Búsqueda y filtrado
async function searchProperties(filters) {
    try {
        let url = API_BASE_URL;
        let properties = [];
        
        // Si hay filtros de precio, usar endpoint específico
        if (filters.minPrice !== '' && filters.maxPrice !== '') {
            const minPrice = parseFloat(filters.minPrice) || 0;
            const maxPrice = parseFloat(filters.maxPrice) || 999999999;
            url = `${API_BASE_URL}/price?min=${minPrice}&max=${maxPrice}`;
            properties = await apiCall(url);
        } 
        // Si solo hay dirección, usar endpoint específico
        else if (filters.address) {
            url = `${API_BASE_URL}/address/${encodeURIComponent(filters.address)}`;
            properties = await apiCall(url);
        }
        // Si solo hay tamaño mínimo, usar endpoint específico
        else if (filters.minSize !== '') {
            const minSize = parseFloat(filters.minSize) || 0;
            url = `${API_BASE_URL}/size/${minSize}`;
            properties = await apiCall(url);
        }
        // Si no hay filtros específicos, cargar todas
        else {
            properties = await apiCall(API_BASE_URL);
        }
        
        // Aplicar filtros adicionales del lado del cliente
        let filteredProperties = properties || [];
        
        if (filters.address && !url.includes('/address/')) {
            filteredProperties = filteredProperties.filter(property =>
                property.address.toLowerCase().includes(filters.address.toLowerCase())
            );
        }
        
        if (filters.minPrice !== '' && !url.includes('/price')) {
            const minPrice = parseFloat(filters.minPrice);
            filteredProperties = filteredProperties.filter(property =>
                property.price >= minPrice
            );
        }
        
        if (filters.maxPrice !== '' && !url.includes('/price')) {
            const maxPrice = parseFloat(filters.maxPrice);
            filteredProperties = filteredProperties.filter(property =>
                property.price <= maxPrice
            );
        }
        
        if (filters.minSize !== '' && !url.includes('/size')) {
            const minSize = parseFloat(filters.minSize);
            filteredProperties = filteredProperties.filter(property =>
                property.size >= minSize
            );
        }
        
        currentProperties = filteredProperties;
        displayProperties(filteredProperties);
        
    } catch (error) {
        showNotification('Error en la búsqueda: ' + error.message, 'error');
        displayProperties([]);
    }
}

// Event handlers
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        showNotification('Por favor corrige los errores en el formulario', 'error');
        return;
    }
    
    const propertyData = {
        address: elements.propertyAddress.value.trim(),
        price: parseFloat(elements.propertyPrice.value),
        size: parseFloat(elements.propertySize.value),
        description: elements.propertyDescription.value.trim()
    };
    
    if (editingPropertyId) {
        await updateProperty(editingPropertyId, propertyData);
    } else {
        await createProperty(propertyData);
    }
}

function handleSearch() {
    const filters = {
        address: elements.searchAddress.value.trim(),
        minPrice: elements.minPrice.value,
        maxPrice: elements.maxPrice.value,
        minSize: elements.minSize.value
    };
    
    searchProperties(filters);
}

function clearFilters() {
    elements.searchAddress.value = '';
    elements.minPrice.value = '';
    elements.maxPrice.value = '';
    elements.minSize.value = '';
    loadProperties();
}

function confirmDelete(property) {
    elements.propertyToDelete.textContent = property.address;
    elements.confirmModal.classList.remove('hidden');
    
    // Remover listeners anteriores y agregar nuevo
    elements.confirmDelete.onclick = () => deleteProperty(property.id);
}

// Funciones de visualización
function displayProperties(properties) {
    if (!properties || properties.length === 0) {
        elements.propertiesList.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        elements.propertiesList.parentElement.classList.add('hidden');
        return;
    }
    
    elements.emptyState.classList.add('hidden');
    elements.propertiesList.parentElement.classList.remove('hidden');
    
    // Paginación simple (lado del cliente)
    const itemsPerPage = 9;
    totalPages = Math.ceil(properties.length / itemsPerPage);
    currentPage = Math.min(currentPage, totalPages - 1);
    if (currentPage < 0) currentPage = 0;
    
    const startIndex = currentPage * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProperties = properties.slice(startIndex, endIndex);
    
    elements.propertiesList.innerHTML = paginatedProperties.map(property => createPropertyCard(property)).join('');
    updatePaginationInfo();
}

function createPropertyCard(property) {
    return `
        <div class="property-card" data-id="${property.id}">
            <div class="property-header">
                <span class="property-id">ID: ${property.id}</span>
                <div class="property-actions">
                    <button class="btn btn-primary" onclick="openEditModal(${JSON.stringify(property).replace(/"/g, '&quot;')})">
                        ✏️ Editar
                    </button>
                    <button class="btn btn-danger" onclick="confirmDelete(${JSON.stringify(property).replace(/"/g, '&quot;')})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
            
            <div class="property-info">
                <div class="property-address">${escapeHtml(property.address)}</div>
                
                <div class="property-details">
                    <div class="property-detail">
                        <span class="property-detail-label">💰 Precio</span>
                        <span class="property-detail-value">$${formatNumber(property.price)}</span>
                    </div>
                    <div class="property-detail">
                        <span class="property-detail-label">📐 Tamaño</span>
                        <span class="property-detail-value">${formatNumber(property.size)} m²</span>
                    </div>
                </div>
                
                ${property.description ? `
                    <div class="property-description">
                        ${escapeHtml(property.description)}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function changePage(newPage) {
    if (newPage >= 0 && newPage < totalPages) {
        currentPage = newPage;
        displayProperties(currentProperties);
    }
}

function updatePaginationInfo() {
    elements.pageInfo.textContent = `Página ${currentPage + 1} de ${totalPages || 1}`;
    elements.prevPage.disabled = currentPage <= 0;
    elements.nextPage.disabled = currentPage >= totalPages - 1;
}

function showLoading(show) {
    if (show) {
        elements.loading.classList.remove('hidden');
        elements.propertiesList.style.opacity = '0.5';
    } else {
        elements.loading.classList.add('hidden');
        elements.propertiesList.style.opacity = '1';
    }
}

// Funciones auxiliares
function formatNumber(number) {
    return new Intl.NumberFormat('es-CO').format(number);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Hacer funciones globales para onclick handlers
window.openEditModal = openEditModal;
window.confirmDelete = confirmDelete;