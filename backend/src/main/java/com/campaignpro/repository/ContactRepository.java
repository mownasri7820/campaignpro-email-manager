package com.campaignpro.repository;

import com.campaignpro.model.Contact;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ContactRepository extends MongoRepository<Contact, String> {
    List<Contact> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Contact> findByUserIdAndGroupName(String userId, String groupName);
}
