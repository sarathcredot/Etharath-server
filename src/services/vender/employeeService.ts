
import { get } from "http"
import { Role, VendorEmployee } from "../../models/vendorEmployee"
import { GetallArrgu } from "../../types/product"
import mongoose, { ObjectId } from "mongoose"



type EmployeeData = {

    vendorId: any,
    userName: string,
    email: string,
    phoneNumber: string,
    imgUrl?: string,
    accType: 'SUPER' | 'SUB',
    access?: string[],
    wareHouse: boolean,
    allowWareHouse: ObjectId[]

}

type EmployeeRoleData = {

    roleName: string,
    description: string,
    permissions: string[]

}



export const vendorEmployeeService = {

    getAllEmployees: async (vendorId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { vendorId: new mongoose.Types.ObjectId(vendorId) }

                if (data.search) {

                    query.$or = [

                        { userName: { $regex: data.search, $options: 'i' } },

                    ]
                }

                const skip = (data.page - 1) * data.limit;

                const pipeline = [
                    { $match: query },
                    // {
                    //     $lookup: {
                    //         from: 'vendoremployeeroles',
                    //         localField: 'role',
                    //         foreignField: '_id',
                    //         as: 'VendorEmployeeRole'
                    //     }
                    // },
                    // {
                    //     $unwind: {
                    //         path: '$VendorEmployeeRole',
                    //         preserveNullAndEmptyArrays: true
                    //     }
                    // }
                ]
                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                // Count pipeline
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];


                const [employees, countResult] = await Promise.all([
                    VendorEmployee.aggregate(dataPipeline as any),
                    VendorEmployee.aggregate(countPipeline as any)
                ]);

                const total = countResult.length > 0 ? countResult[0].total : 0;

                resolve({
                    result: employees,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Employees fetched successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    createEmployee: (data: EmployeeData) => {

        return new Promise(async (resolve, reject) => {
            try {

                // check this email or phone number is already used

                const existingEmployee = await VendorEmployee.findOne({
                    $or: [
                        { email: data.email },
                        { phoneNumber: data.phoneNumber }
                    ]
                })

                if (existingEmployee) {
                    return reject('Email or Phone number already used')
                }

                const newEmployee = new VendorEmployee({
                    ...data
                })

                const savedEmployee = await newEmployee.save()

                resolve(savedEmployee)


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getEmployeeDetailsById: async (employeeId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const employee = await VendorEmployee.findById(employeeId)

                if (!employee) {

                    throw new Error('Employee not found')

                }

                resolve(employee)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    updateEmployeeDetailsById: (employeeId: any, data: EmployeeData) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedEmployee = await VendorEmployee.findByIdAndUpdate(employeeId, data, { new: true })

                if (!updatedEmployee) {

                    throw new Error('Employee not found')

                }

                resolve(updatedEmployee)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    isSuspended: async (employeeId: any, status: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await VendorEmployee.findByIdAndUpdate(employeeId, {

                    $set: {
                        isSuspend: status
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error('Employee not found')

                }


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    deleteEmployee: async (employeeId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await VendorEmployee.findByIdAndDelete(employeeId)

                if (!result) {

                    throw new Error('Employee not found')

                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },



    // role management


    createEmployeeRole: (data: EmployeeRoleData) => {

        return new Promise(async (resolve, reject) => {
            try {

                // check if role name already exists

                const existingRole = await Role.findOne({ roleName: data.roleName })

                if (existingRole) {
                    return reject('Role name already exists')
                }

                const newRole = new Role({
                    ...data
                })

                const savedRole = await newRole.save()

                resolve(savedRole)
            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllEmployeeRoles: async () => {

        return new Promise(async (resolve, reject) => {

            try {

                const roles = await Role.find()

                resolve(roles)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getEmployeeRoleById: async (roleId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const role = await Role.findById(roleId)

                if (!role) {

                    throw new Error('Role not found')

                }

                resolve(role)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    updateEmployeeRoleById: (roleId: any, data: EmployeeRoleData) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedRole = await Role.findByIdAndUpdate(roleId, data, { new: true })

                if (!updatedRole) {

                    throw new Error('Role not found')

                }

                resolve(updatedRole)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    deleteEmployeeRole: async (roleId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Role.findByIdAndDelete(roleId)

                if (!result) {

                    throw new Error('Role not found')

                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    isSuspendedRole: async (roleId: any, status: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Role.findByIdAndUpdate(roleId, {

                    $set: {
                        isSuspend: status
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error('Role not found')
                }
                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },




}