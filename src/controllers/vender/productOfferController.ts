

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { productOfferServices } from "../../services/vender/productOfferServices";






export const productOfferController = {

    createOffer: async (req: any, res: Response) => {
        // const userId = req.user?.id;
        const offerData = req.body;

        try {
            const newOffer = await productOfferServices.createOffer(req?.user, offerData);

            handleResponse.handleSuccess(res, newOffer, "Offer created successfully", 201);

        } catch (error) {

            handleResponse.handleError(res, 500, (error as Error).message);

        }
    },

    getAllOffers: async (req: any, res: Response) => {
        // const userId = req.user?.id;
        const { search, status, limit = 10, page = 1 } = req.query;

        try {
            const offers = await productOfferServices.getAllOffers(req?.user, {
                search,
                status,
                limit: Number(limit),
                page: Number(page)
            });

            handleResponse.handleSuccess(res, offers, "Offers fetched successfully", 200);

        } catch (error) {

            handleResponse.handleError(res, 500, (error as Error).message);

        }
    },

    getOfferById: async (req: Request, res: Response) => {
        const { offerId } = req.params;

        try {
            const offer = await productOfferServices.getOfferById(offerId);

            handleResponse.handleSuccess(res, offer, "Offer fetched successfully", 200);

        } catch (error) {

            handleResponse.handleError(res, 500, (error as Error).message);

        }
    },

    deleteOffer: async (req: Request, res: Response) => {

        const { offerId } = req.params;

        try {
            const deletedOffer = await productOfferServices.deleteOffer(offerId);

            handleResponse.handleSuccess(res, deletedOffer, "Offer deleted successfully", 200);

        } catch (error) {

            handleResponse.handleError(res, 500, (error as Error).message);

        }
    },

    updateStatus: async (req: Request, res: Response) => {

        const { offerId } = req.params;
        const { status } = req.body;

        try {
            const updatedOffer = await productOfferServices.updateStatus(offerId, status);

            handleResponse.handleSuccess(res, updatedOffer, "Offer status updated successfully", 200);

        } catch (error) {

            handleResponse.handleError(res, 500, (error as Error).message);

        }
    },





}