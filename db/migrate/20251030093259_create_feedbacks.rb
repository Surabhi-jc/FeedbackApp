class CreateFeedbacks < ActiveRecord::Migration[8.0]
  def change
    create_table :feedbacks do |t|
      t.string :category, null: false
      t.text :description, null: false
      t.string :location
      t.string :image
      t.string :urgency
      t.string :name, null: false
      t.string :email
      t.references :user, foreign_key: true

      t.timestamps
    end
  end
end
