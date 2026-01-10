

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { adminProductService } from "../../services/admin/productService"
import { AccessRequesType } from "../../types/product";




export const adminProductController = {



    addProduct: async (req: any, res: Response) => {

        try {

            const result = await adminProductService.addProduct(req?.user?._id, req.body)

            handleResponse.handleSuccess(res, result, "product created successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    getAllRequestedProducts: async (req: Request, res: Response) => {

        try {

            console.log(req.query)
            const { search,
                status,
                limit = 10,
                page = 1 } = req.query


            const result = await adminProductService.getAllRequestedProducts({
                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Products fetched successfully", 200);



        } catch (error: any) {

            console.log("pro")
            handleResponse.handleError(res, "", error, 500)

        }




    },


    updateProduct: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params
            const result = await adminProductService.updateProduct(proId, req.body)
            handleResponse.handleSuccess(res, result, "product updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)


        }

    },


    updateProductAndAddToList: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params
            const result = await adminProductService.updateProductAndAddToList(proId, req.body)
            handleResponse.handleSuccess(res, result, "product added to list successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)


        }

    },



    getAllProducts: async (req: Request, res: Response) => {

        try {

            console.log(req.query)
            const { search,
                status,
                isSuspend,
                limit = null,
                page = 1 } = req.query


            const result = await adminProductService.getAllProduct({
                search,
                status,
                isSuspend,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Products fetched successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    getProductsByID: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params

            const result = await adminProductService.getProductById(proId)

            handleResponse.handleSuccess(res, result, "Product fetched successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    getAllStocksByProdectId: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params

            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query

            const result = await adminProductService.getAllStocksByProdectId(proId, {
                search,
                status,
                isSuspend,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Product stocks fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)


        }

    },

    verifyProductStockById: async (req: Request, res: Response) => {

        try {

            const { proId, reqId } = req.params
            const { status } = req.body

            const result: any = await adminProductService.verifyProductStockById(proId, reqId, status)

            handleResponse.handleSuccess(res, result, result.message, 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    isSuspendProductStock: async (req: Request, res: Response) => {

        try {

            const { proId, reqId } = req.params
            const { isSuspend } = req.body

            const result: any = await adminProductService.isSuspendProductStock(proId, reqId, isSuspend)

            handleResponse.handleSuccess(res, result, result.message, 200);


        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500)

        }

    },



    deleteProduct: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params

            const result = await adminProductService.deleteProduct(proId)
            handleResponse.handleSuccess(res, result, "Products deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    verifyProduct: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params
            const { status } = req.body

            const result = await adminProductService.verifyProduct(proId, status)
            handleResponse.handleSuccess(res, result, `this product vefification is ${status}`, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },


    isSuspendProduct: async (req: Request, res: Response) => {

        try {

            const { proId } = req.params
            const { status } = req.body

            const result: any = await adminProductService.isSuspendProduct(proId, status)
            handleResponse.handleSuccess(res, result, result.message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },


    //  add stock to a product. use vendor id

    addProductStockUserVendorId: async (req: any, res: Response) => {

        try {

            const { proId } = req.params

            const data: AccessRequesType = {

                productId: proId,
                price_loyal_customer: req.body.price_loyal_customer,
                price_normal_customer: req.body.price_normal_customer,
                requestedBy: req.body.requestedBy,
                warrantyPeriod: req.body.warrantyPeriod,
                warranty_type: req.body.warranty_type
            }

            const result = await adminProductService.addProductStockUseVendorId(data)

            handleResponse.handleSuccess(res, result, "stock added successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },


    // get productStockDetails by id


    getProductStockById: async (req: any, res: Response) => {

        try {

            const { reqId } = req.params
            const { proId } = req.params

            const result = await adminProductService.getProductStockDetialsById(proId, reqId)

            handleResponse.handleSuccess(res, result, "stock fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    getProductStockAvailabelWaerehouse: async (req: any, res: Response) => {

        try {

            const { reqId, proId, } = req.params
            const {
                search,
                limit = 10,
                filter,
                status,
                page = 1
            } = req.query

            const result = await adminProductService.getProductStockAvailabelWaerehouse(proId, reqId, {
                search,
                limit: Number(limit),
                page: Number(page),
                filter,
                status
            })

            handleResponse.handleSuccess(res, result, "stock fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    updateProductStatusInWarehouse: async (req: Request, res: Response) => {

        try {

            const { warehouseId, reqId } = req.params;
            console.log("ststus", req.body)

            const result = await adminProductService.updateProductStatusInWarehouse(warehouseId, reqId, req.body.status)

            handleResponse.handleSuccess(res, result, "Products status updated successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    updateProductStockInWarehouse: async (req: Request, res: Response) => {

        try {

            const { warehouseId, reqId } = req.params;
            const { stock } = req.body

            const result = await adminProductService.updateProductStockInWarehouse(warehouseId, reqId, stock)

            handleResponse.handleSuccess(res, result, "Products stock quantity updated successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },



    //  update stock details. 


    stockEditById: async (req: any, res: Response) => {

        try {

            const { reqId } = req.params

            const data = {
                price_normal_customer: req.body.price_normal_customer,
                price_loyal_customer: req.body.price_loyal_customer,
                warrantyPeriod: req.body.warrantyPeriod,
                warranty_type: req.body.warranty_type

            }
            const result = await adminProductService.updateProductStocksById(reqId, data)
            handleResponse.handleSuccess(res, result, "Product stock updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    // delete product stock


    deleteProductStockByID: async (req: Request, res: Response) => {

        try {

            const { reqId } = req.params
            const result = await adminProductService.deleteProductStockByID(reqId)
            handleResponse.handleSuccess(res, result, "Product stock deleted successfully", 200);
        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    // get all vendors requested products

    // getAllRequestedProducts: async (req: any, res: Response) => {


    //     try {

    //         const userId = req?.user?._id
    //         const {
    //             search,
    //             limit = 10,
    //             page = 1 } = req.query

    //         const result = await adminProductService.getAllRequestedProducts({
    //             search,
    //             limit: Number(limit),
    //             page: Number(page)
    //         })

    //         handleResponse.handleSuccess(res, result, "Vendors requested Products fetched successfully", 200);

    //     } catch (error: any) {

    //         handleResponse.handleError(res, "", error, 500)
    //     }

    // },

    getallOrderbyProductId: async (req: any, res: Response) => {

        try {

            const { proId } = req.params
            const { search,
                limit = 10,
                page = 1 } = req.query

            const result = await adminProductService.getallOrderbyProductId(proId, {
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Orders fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    }


}