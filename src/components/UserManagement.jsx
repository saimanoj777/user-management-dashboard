// Updated src/components/UserManagement.jsx
import React, { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'react-toastify'
import UserList from './UserList'
import UserFormModal from './UserFormModal'
import FilterModal from './FilterModal'
import Pagination from './Pagination'
import ConfirmModal from './ConfirmModal'

const API_BASE_URL = 'https://jsonplaceholder.typicode.com'

const UserManagement = () => {
  const [localUsers, setLocalUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)
  const [confirmConfig, setConfirmConfig] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [filters, setFilters] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: ''
  })

  // Fetch initial users
  const { data: initialUsers = [], isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/users`)
      return response.data
    },
  })

  useEffect(() => {
    if (initialUsers.length > 0) {
      setLocalUsers(initialUsers)
    }
  }, [initialUsers])

  // Add user mutation
  const addUserMutation = useMutation({
    mutationFn: (userData) => axios.post(`${API_BASE_URL}/users`, userData),
    onSuccess: (response) => {
      setLocalUsers(prev => [response.data, ...prev])
      setIsAddModalOpen(false)
      toast.success('User added successfully!')
    },
    onError: (error) => {
      toast.error('Error adding user: ' + error.message)
    }
  })

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: ({ id, userData }) => axios.put(`${API_BASE_URL}/users/${id}`, userData),
    onSuccess: (response) => {
      setLocalUsers(prev => prev.map(u => u.id === response.data.id ? response.data : u))
      setIsEditModalOpen(false)
      setSelectedUser(null)
      toast.success('User updated successfully!')
    },
    onError: (error) => {
      toast.error('Error updating user: ' + error.message)
    }
  })

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id) => axios.delete(`${API_BASE_URL}/users/${id}`),
    onSuccess: (_, id) => {
      setLocalUsers(prev => prev.filter(u => u.id !== id))
      toast.success('User deleted successfully!')
    },
    onError: (error) => {
      toast.error('Error deleting user: ' + error.message)
    }
  })

  const handleAddUser = (userData) => {
    const userWithId = {
      ...userData,
      id: Math.max(...localUsers.map(u => u.id), 0) + 1, // Generate local ID
      company: { name: userData.department || 'Unknown' },
      username: userData.name.toLowerCase().replace(/\s/g, '') // Mock username
    }
    addUserMutation.mutate(userWithId)
  }

  const handleEditUser = (userData) => {
    updateUserMutation.mutate({ id: selectedUser.id, userData: { ...userData, company: { name: userData.department } } })
  }

  const handleDeleteUser = (id) => {
    setConfirmConfig({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this user? This action cannot be undone.',
      onConfirm: () => {
        deleteUserMutation.mutate(id)
        setConfirmConfig(null)
      },
      onCancel: () => setConfirmConfig(null)
    })
  }

  // Apply filters
  const filteredUsers = localUsers.filter(user => {
    const [firstName, ...lastNameParts] = user.name.split(' ')
    const lastName = lastNameParts.join(' ')
    
    return (
      (filters.firstName ? firstName.toLowerCase().includes(filters.firstName.toLowerCase()) : true) &&
      (filters.lastName ? lastName.toLowerCase().includes(filters.lastName.toLowerCase()) : true) &&
      (filters.email ? user.email.toLowerCase().includes(filters.email.toLowerCase()) : true) &&
      (filters.department ? user.company?.name.toLowerCase().includes(filters.department.toLowerCase()) : true)
    )
  })

  // Apply search
  const searchedUsers = filteredUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Pagination
  const paginatedUsers = searchedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center p-8 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Users</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Reload Page
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management Dashboard</h1>
        <p className="text-gray-600">Efficiently manage your user database</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 pr-4 py-3 border-gray-200 shadow-sm w-full"
          />
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <div className="flex flex-wrap gap-3">
        {/* Add User Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 rounded-md bg-blue-600 text-white px-4 py-2 text-sm font-medium shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add User
        </button>

        {/* Filter Button */}
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="flex items-center gap-2 rounded-md bg-gray-100 text-gray-800 px-4 py-2 text-sm font-medium shadow hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
          Filter
        </button>
      </div>
      </div>

      {/* User List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
            <p className="text-gray-600">Loading users...</p>
          </div>
        ) : (
          <>
            <UserList
              users={paginatedUsers}
              onEdit={(user) => {
                setSelectedUser({
                  ...user,
                  department: user.company?.name
                })
                setIsEditModalOpen(true)
              }}
              onDelete={handleDeleteUser}
            />
            <Pagination
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              setCurrentPage={setCurrentPage}
              setItemsPerPage={setItemsPerPage}
              totalItems={100}
            />
          </>
        )}
      </div>

      {/* Modals */}
      <UserFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddUser}
        title="Add New User"
        initialData={{}}
        isLoading={addUserMutation.isPending}
      />

      <UserFormModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedUser(null)
        }}
        onSubmit={handleEditUser}
        title="Edit User"
        initialData={selectedUser || {}}
        isLoading={updateUserMutation.isPending}
      />

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onApply={setFilters}
      />

      <ConfirmModal
        isOpen={!!confirmConfig}
        title={confirmConfig?.title}
        message={confirmConfig?.message}
        onConfirm={confirmConfig?.onConfirm}
        onCancel={confirmConfig?.onCancel}
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  )
}

export default UserManagement