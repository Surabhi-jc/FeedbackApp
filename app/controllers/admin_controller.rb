require "csv"
class AdminController < ApplicationController
  skip_before_action :verify_authenticity_token


  def feedbacks_overview
    total = Feedback.count
    pending = Feedback.where(status: "pending").count
    resolved = Feedback.where(status: "resolved").count
    high_priority = Feedback.where(urgency: "critical", status: "pending").count

    feedbacks = Feedback.order(created_at: :desc)

    render json: {
      stats: {
        total: total,
        pending: pending,
        resolved: resolved,
        highPriority: high_priority
      },
      feedbacks: feedbacks
    }
  end

  def toggle_status
    feedback = Feedback.find(params[:id])
    new_status = feedback.status == "pending" ? "resolved" : "pending"
    if feedback.update(status: new_status)
      render json: { success: true, status: new_status }
    else
      render json: { success: false, errors: feedback.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def export_feedbacks
    feedbacks = Feedback.all

    csv_data = CSV.generate(headers: true) do |csv|
      csv << ["Name", "Category", "Urgency", "Location", "Status", "Description", "Created At"]

      feedbacks.each do |fb|
        csv << [
          fb.name,
          fb.category,
          fb.urgency,
          fb.location,
          fb.status,
          fb.description,
          fb.created_at.strftime("%Y-%m-%d %H:%M")
        ]
      end
    end

    send_data csv_data, filename: "feedbacks_#{Date.today}.csv", type: "text/csv"
  end

end
