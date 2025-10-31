
  class FeedbacksController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      feedback = Feedback.new(feedback_params)

      if feedback.save
        render json: { message: "Feedback submitted successfully" }, status: :ok
      else
        render json: { errors: feedback.errors.full_messages }, status: :unprocessable_entity
      end
    end



    private

    def feedback_params
      params.permit(:category, :description, :location, :image, :urgency, :name, :email, :user_id)
    end
  end

