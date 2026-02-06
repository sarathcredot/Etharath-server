

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { vendorProductService } from "../../services/vender/productService"
import { AccessRequesType } from "../../types/product"
import { USER_ROLES } from "../../utils/constants";









export const vendorProductController = {

    getAllProducts: async (req: Request, res: Response) => {

        try {

            const {
                search,
                limit = 10,
                page = 1 } = req.query

            const result = await vendorProductService.getAllProduct({
                search,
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

            const result = await vendorProductService.getProductById(proId)

            handleResponse.handleSuccess(res, result, "Product fetched successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    productAccessRequestByVender: async (req: any, res: Response) => {

        try {

            const { proId } = req.params

            let createdId

            if (req?.user?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                createdId = req?.user?.vendorId

            } else {

                createdId = req?.user?._id
            }

            const data: AccessRequesType = {

                productId: proId,
                requestedBy: createdId,
                price_loyal_customer: req.body.price_loyal_customer,
                price_normal_customer: req.body.price_normal_customer,
                warrantyPeriod: req.body.warrantyPeriod,
                warranty_type: req.body.warranty_type,
                hidePrice: req.body.hidePrice,
            }

            const result = await vendorProductService.productAccessRequestByVender(data)

            handleResponse.handleSuccess(res, result, "Products request sent successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    addOwnProduct: async (req: any, res: Response) => {

        try {


            const result = await vendorProductService.addOwnProduct(req?.user, req.body)

            handleResponse.handleSuccess(res, result, "Product added successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },


    getOwnProducts: async (req: any, res: Response) => {


        try {

            const userId = req?.user?._id;

            const { search, limit = 10, page = 1 } = req.query;

            const result = await vendorProductService.getOwnProducts(req?.user, {
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Own products fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },


    updateOwnProduct: async (req: any, res: Response) => {

        try {

            const { proId } = req.params;
            // const userId = req?.user?._id;

            const result = await vendorProductService.updateOwnProduct(req?.user, proId, req.body);

            handleResponse.handleSuccess(res, result, "Own product updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },



    getAllMyProduct: async (req: any, res: Response) => {

        try {

            const {
                search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query

            const result = await vendorProductService.getAllMyProduct(req?.user, {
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

    getAllMyProductForOrderCreate: async (req: any, res: Response) => {

        try {


            const result = await vendorProductService.getAllMyProductForOrderCreate(req?.user)

            handleResponse.handleSuccess(res, result, "Products fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    getMyProductStockById: async (req: any, res: Response) => {


        try {

            const { reqId } = req.params

            const result = await vendorProductService.getMyProductStockById(reqId)

            handleResponse.handleSuccess(res, result, "stock fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    isSuspendProductStock: async (req: any, res: Response) => {

        try {

            const { reqId } = req.params

            const { isSuspend } = req.body

            const result: any = await vendorProductService.isSuspendProductStock(reqId, isSuspend)

            handleResponse.handleSuccess(res, result, result.message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

   stockEditById: async (req: any, res: Response) => {

        try {

            const { reqId } = req.params

            const data = {
                price_normal_customer: req.body.price_normal_customer,
                price_loyal_customer: req.body.price_loyal_customer,
                warrantyPeriod: req.body.warrantyPeriod,
                warranty_type: req.body.warranty_type,
                hidePrice: req.body.hidePrice

            }

            const result = await vendorProductService.stockEditById(reqId, data)
            handleResponse.handleSuccess(res, result, "Product stock updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    deleteProductStock: async (req: any, res: Response) => {

        try {

            const { reqId } = req.params

            const result = await vendorProductService.deleteProductStock(reqId)

            handleResponse.handleSuccess(res, result, "Product stock deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },
    getAllProductCategory: async (req: Request, res: Response) => {
    
        console.log('IN - 0')
            try {
                console.log('IN - 1')
                const result = await vendorProductService.getAllProductCategory();
    
                handleResponse.handleSuccess(res, result, "Product categories fetched successfully", 200);
    
            } catch (error: any) {
                console.log("ERRORRRR = ",error)
    
                handleResponse.handleError(res, "", error, 500);
    
            }
        }
}