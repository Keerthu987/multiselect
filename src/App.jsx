import React, { useEffect, useRef, useState } from 'react'
import Pills from './Components/Pills';

const App = () => {
   const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUserSet, setSelectedUserSet] = useState(new Set());
  const [activeSuggestion, setActiveSuggestion] = useState(0);

  const inputRef=useRef(null)

  useEffect(()=>{
   const fetchUsers=()=>{
    setActiveSuggestion(0)
    if(searchTerm.trim()===""){
      setSuggestions([])
      return;
    }
      fetch(`https://dummyjson.com/users/search?q=${searchTerm}`)
        .then((res) => res.json())
        .then((data) => setSuggestions(data))
        .catch((err) => {
          console.error(err);
        });
   }

   fetchUsers();
  },[searchTerm])

const handleSelectUser=(user)=>{
  setSelectedUsers([...selectedUsers,user])
  setSelectedUserSet(new Set([...selectedUserSet,user.email]))
  setSearchTerm("")
  setSuggestions([])
  inputRef.current.focus()
}
  const handleRemoveUsers=(user)=>{
    const updatedUsers=selectedUsers.filter((s)=>s.id!==user.id)
    setSelectedUsers(updatedUsers)
    const updatedEmails=new Set(selectedUserSet)
    updatedEmails.delete(user.email)
    setSelectedUserSet(updatedEmails)
  }

  const handleKeyDown=(e)=>{
    if(e.key==="Backspace" && e.target.value== "" && selectedUsers.length>0){
      const lastUser=selectedUsers[selectedUsers.length-1];
      handleRemoveUsers(lastUser)
      setSuggestions([])

    }
    else if(e.key==="ArrowDown" && suggestions?.users?.length>0){
      e.preventDefault();
      setActiveSuggestion((prev)=>prev<suggestions.users.length-1?prev+1:prev)
    }
    else if(e.key==="ArrowUp" && suggestions?.users?.length>0){
      e.preventDefault()
      setActiveSuggestion((prev)=>(prev>0 ?prev-1:0))
    }
    else if(e.key=="Enter" && activeSuggestion>=0 && activeSuggestion<suggestions.users.length){
      handleSelectUser(suggestions.users[activeSuggestion])
    }
  }
  return (
    <div className='user-search-container'>
      <div className="user-search-input">
        {selectedUsers.map((user)=>{
          return (
            <Pills key={user.email} image={user.image}
            text={`${user.firstName } ${user.lastName}`}
            onClick={()=>handleRemoveUsers(user)}
            />
          )
        })}

        <div>
          <input
          autoFocus
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search For a User..."
            onKeyDown={handleKeyDown}
          />
                     <ul className="suggestions-list">
            {suggestions?.users?.map((user, index) => {
              return !selectedUserSet.has(user.email) ? (
                <li
                  className={index === activeSuggestion ? "active" : ""}
                  key={user.email}
                  onClick={() => handleSelectUser(user)}
                >
                  <img
                    src={user.image}
                    alt={`${user.firstName} ${user.lastName}`}
                  />
                  <span>
                    {user.firstName} {user.lastName}
                  </span>
                </li>
              ) : (
                <></>
              );
            })}
          </ul>
        </div>
      </div>
      
    </div>
  )
}

export default App
