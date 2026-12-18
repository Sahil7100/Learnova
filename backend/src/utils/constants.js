export const UserRoleEnum = Object.freeze({
    "ADMIN": "ADMIN",
    "STUDENT": "STUDENT" 
})

export const AvailableUserRoles = Object.values(UserRoleEnum)

export const ExamStatusEnum = Object.freeze({
    "REGISTERED": "REGISTERED",
    "NOT_STARTED": "NOT_STARTED",
    "IN_PROGRESS": "IN_PROGRESS",
    "COMPLETED": "COMPLETED"
})

export const AvailableExamStatuses = Object.values(ExamStatusEnum)