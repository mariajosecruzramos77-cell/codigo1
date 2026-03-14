const { useState, useEffect } = React;

// Setup color palette for Pokemon types
const getTypeColor = (type) => {
  const typeColors = {
    normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
    grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
    ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
    rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', dark: '#705898',
    steel: '#B7B7CE', fairy: '#D685AD',
  };
  return typeColors[type.toLowerCase()] || '#475569';
};

// Icons Components
const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const SearchIcon = () => (
  <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

function App() {
  const [pokemonList, setPokemonList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPokemon, setEditingPokemon] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    types: ''
  });

  // Load initial data
  useEffect(() => {
    const fetchPokemon = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=24');
        const data = await response.json();
        
        const detailedPokemon = await Promise.all(
          data.results.map(async (p) => {
            const res = await fetch(p.url);
            const details = await res.json();
            return {
              id: details.id,
              name: details.name,
              image: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
              types: details.types.map(t => t.type.name),
              isCustom: false
            };
          })
        );
        
        setPokemonList(detailedPokemon);
      } catch (error) {
        console.error("Error fetching Pokemon:", error);
      } finally {
        setTimeout(() => setIsLoading(false), 500); // nice delay to show animation
      }
    };
    fetchPokemon();
  }, []);

  const handleOpenModal = (pokemon = null) => {
    if (pokemon) {
      setEditingPokemon(pokemon);
      setFormData({
        name: pokemon.name,
        image: pokemon.image,
        types: pokemon.types.join(', ')
      });
    } else {
      setEditingPokemon(null);
      setFormData({ name: '', image: '', types: '' });
    }
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPokemon(null);
    document.body.style.overflow = 'auto';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Parse types
    const typesArray = formData.types.split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t !== '');
    
    const processedImage = formData.image || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png';
    const processedTypes = typesArray.length ? typesArray : ['unknown'];

    if (editingPokemon) {
      // Update
      setPokemonList(pokemonList.map(p => 
        p.id === editingPokemon.id 
          ? { ...p, name: formData.name, image: processedImage, types: processedTypes }
          : p
      ));
    } else {
      // Create
      const newPokemon = {
        id: Date.now(), 
        name: formData.name,
        image: processedImage,
        types: processedTypes,
        isCustom: true
      };
      setPokemonList([newPokemon, ...pokemonList]);
    }
    handleCloseModal();
  };

  const handleDelete = (id, name) => {
    if(window.confirm(`¿Estás seguro de que quieres liberar a ${name.toUpperCase()}?`)) {
      setPokemonList(pokemonList.filter(p => p.id !== id));
    }
  };

  const filteredList = pokemonList.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header>
        <h1>Pokédex Manager</h1>
        <p className="subtitle">Explora, crea, edita y administra tus Pokémon</p>
      </header>

      <main>
        <div className="controls-container">
          <div className="search-wrapper">
            <SearchIcon />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Buscar Pokémon por nombre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '3rem', background: 'var(--glass-bg)' }}
            />
          </div>
          <button className="btn" onClick={() => handleOpenModal()}>
            <PlusIcon />
            Crear Pokémon
          </button>
        </div>

        {isLoading ? (
          <div className="loader-container">
            <div className="pokeball-loader"></div>
            <p style={{ marginTop: '2rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '1px' }}>
              CONECTANDO AL PC DE BILL...
            </p>
          </div>
        ) : (
          <div className="pokemon-grid">
            {filteredList.map((pokemon, index) => (
              <div 
                className="pokemon-card" 
                key={pokemon.id}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="pokemon-id">
                  #{String(pokemon.isCustom ? 'MY' : pokemon.id).padStart(3, '0')}
                </div>
                
                <div className="pokemon-image-container">
                  <img 
                    src={pokemon.image} 
                    alt={pokemon.name} 
                    className="pokemon-image" 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                    }}
                  />
                </div>
                
                <h3 className="pokemon-name">{pokemon.name}</h3>
                
                <div className="pokemon-types">
                  {pokemon.types.map(type => (
                    <span 
                      key={type} 
                      className="type-badge"
                      style={{ backgroundColor: getTypeColor(type) }}
                    >
                      {type}
                    </span>
                  ))}
                </div>
                
                <div className="card-actions">
                  <button 
                    className="btn" 
                    style={{ background: 'rgba(255,255,255,0.1)', flex: 1 }}
                    onClick={() => handleOpenModal(pokemon)}
                    title="Editar"
                  >
                    <EditIcon /> Editar
                  </button>
                  <button 
                    className="btn danger icon-only" 
                    onClick={() => handleDelete(pokemon.id, pokemon.name)}
                    title="Eliminar"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
            
            {filteredList.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)', background: 'var(--glass-bg)', borderRadius: '20px' }}>
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Empty" style={{ opacity: 0.5, marginBottom: '1rem', width: '64px' }}/>
                <h3>No se encontraron Pokémon</h3>
                <p style={{ marginTop: '0.5rem' }}>Intenta buscar otro nombre o crea tu propio Pokémon.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseModal}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            
            <div className="modal-header">
              <h2 className="modal-title">
                {editingPokemon ? 'Editar Pokémon' : 'Nuevo Pokémon'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nombre del Pokémon *</label>
                <input 
                  type="text" 
                  name="name" 
                  className="form-input" 
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ej: Pikachu"
                  required 
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">URL de la Imagen</label>
                <input 
                  type="url" 
                  name="image" 
                  className="form-input" 
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://ejemplo.com/imagen.png"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Tipos (separados por coma)</label>
                <input 
                  type="text" 
                  name="types" 
                  className="form-input" 
                  value={formData.types}
                  onChange={handleInputChange}
                  placeholder="Ej: electric, normal"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn success">
                  {editingPokemon ? 'Actualizar' : 'Guardar Pokémon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
