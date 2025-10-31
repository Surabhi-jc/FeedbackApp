class AddStatusToFeedbacks < ActiveRecord::Migration[8.0]
  def change
    add_column :feedbacks, :status, :string, default: "pending", null: false
  end
end
